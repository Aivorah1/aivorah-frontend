import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, Modal, StyleSheet, TouchableOpacity, TextInput, Platform, ScrollView, Image, Linking, useWindowDimensions } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import ActivityIndicator from '../../../components/common/AivorahLoader';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { useAuth } from '../../../context/AuthContext';
import { spacing, radius, fonts } from '../../../theme';
import type { AppColors } from '../../../theme';
import { createPost, uploadAttachment, fetchFolders, createFolder, fetchClassWorkspace } from '../api/classPortfolioApi';
import type { ClassWorkspace, PortfolioAttachment, PortfolioFolder, PortfolioKind, PortfolioPost, PortfolioVisibility, UploadedPortfolioMedia } from '../api/classPortfolioApi';
import PortfolioCaption from './PortfolioCaption';

export default function PortfolioComposerModal({ grade, section, workspace, initialKind, draft, onClose, onSaved }: {
  grade: string; section: string; workspace?: ClassWorkspace; initialKind?: PortfolioKind;
  draft?: PortfolioPost;
  onClose: () => void; onSaved: () => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { user } = useAuth();
  const teacherEmail = user?.email || '';
  const { width } = useWindowDimensions();
  const wide = width >= 780;

  const [caption, setCaption] = useState(draft?.caption ?? '');
  const [attachments, setAttachments] = useState<(UploadedPortfolioMedia | PortfolioAttachment)[]>(draft?.attachments ?? []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState<'draft' | 'published' | null>(null);
  const [error, setError] = useState('');
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [preview, setPreview] = useState(false);
  const [showStudents, setShowStudents] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [studentIds, setStudentIds] = useState<string[]>(draft?.tags.map((tag) => tag.studentId) ?? []);
  const [classData, setClassData] = useState(workspace);
  const [classError, setClassError] = useState('');
  const [outcomes, setOutcomes] = useState<string[]>(draft?.learningOutcomes ?? []);
  const [newOutcome, setNewOutcome] = useState('');
  const [visibility, setVisibility] = useState<PortfolioVisibility>(draft?.visibility || 'class');
  const [kind, setKind] = useState<PortfolioKind>(draft?.kind || initialKind || 'activity');

  const [folders, setFolders] = useState<PortfolioFolder[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(draft?.folderId ?? null);
  const [showCreateFolderInput, setShowCreateFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [showFolders, setShowFolders] = useState(false);

  useEffect(() => {
    if (!teacherEmail || !grade) return;
    fetchFolders(grade, section, teacherEmail)
      .then(setFolders)
      .catch((err) => setError(err.message || 'Could not load folders.'));
  }, [teacherEmail, grade, section]);

  useEffect(() => {
    if (!teacherEmail || !grade || workspace) return;
    let active = true;
    fetchClassWorkspace(grade, section)
      .then((data) => { if (active) setClassData(data); })
      .catch((err) => { if (active) setClassError(err.message || 'Could not load student tags.'); });
    return () => { active = false; };
  }, [teacherEmail, grade, section, workspace]);

  async function handleCreateFolder() {
    if (!newFolderName.trim() || creatingFolder) return;
    setCreatingFolder(true);
    setError('');
    try {
      const folder = await createFolder(teacherEmail, grade, section, newFolderName.trim());
      setFolders(prev => [...prev, folder]);
      setSelectedFolderId(folder.id);
      setNewFolderName('');
      setShowCreateFolderInput(false);
    } catch (e: any) {
      setError(e?.message || 'Failed to create folder');
    } finally {
      setCreatingFolder(false);
    }
  }

  function insertText(prefix: string, suffix = '', fallback = '') {
    const { start, end } = selection;
    const content = suffix ? caption.slice(start, end) || fallback : '';
    setCaption(caption.slice(0, start) + prefix + content + suffix + caption.slice(end));
  }

  async function uploadFiles(files: { file: File | { uri: string; name: string; type: string }; size?: number }[]) {
    if (attachments.length + files.length > 10) {
      setError('Add up to 10 photos or videos.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      for (const item of files) {
        if (item.size && item.size > 50 * 1024 * 1024) {
          setError('Files must be 50 MB or smaller.');
          continue;
        }
        const uploaded = await uploadAttachment(item.file, grade, section);
        setAttachments((prev) => [...prev, uploaded]);
      }
    } catch (e: any) {
      setError(e?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  async function pickFile() {
    if (Platform.OS !== 'web') {
      try {
        const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images', 'videos'], allowsMultipleSelection: true });
        if (!result.canceled) await uploadFiles(result.assets.map((asset) => {
          const video = asset.type === 'video';
          return {
            file: { uri: asset.uri, name: asset.fileName || (video ? 'video.mp4' : 'photo.jpg'), type: asset.mimeType || (video ? 'video/mp4' : 'image/jpeg') },
            size: asset.fileSize,
          };
        }));
      } catch {
        setError('Could not open the photo library.');
      }
      return;
    }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.png,.jpg,.jpeg,.gif,.webp,.mp4,.mov,.webm';
    input.multiple = true;
    input.onchange = () => { void uploadFiles(Array.from(input.files || [], (file) => ({ file, size: file.size }))); };
    input.click();
  }

  async function save(status: 'draft' | 'published') {
    if (saving || uploading || creatingFolder) return;
    setError('');
    if (!caption.trim() && attachments.length === 0) {
      setError('Add a caption or at least one photo/video.');
      return;
    }
    setSaving(status);
    try {
      const post = { teacherEmail, grade, section, caption: caption.trim(), status, attachments, folderId: selectedFolderId, studentIds, learningOutcomes: outcomes, visibility, kind };
      if (draft) await createPost(post, draft.id);
      else await createPost(post);
      onSaved();
    } catch (e: any) {
      setError(e?.message || 'Save failed. Please try again.');
    } finally {
      setSaving(null);
    }
  }

  function toggleOutcome(label: string) {
    const value = label.trim();
    if (!value || value.length > 160) return;
    setOutcomes((prev) => prev.includes(value) ? prev.filter((item) => item !== value) : prev.length < 20 ? [...prev, value] : prev);
  }
  const busy = !!saving || uploading || creatingFolder;
  const close = () => { if (!busy) onClose(); };
  const students = classData?.students || [];

  return (
    <Modal transparent animationType="fade" visible onRequestClose={close}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{draft ? 'Edit Portfolio Draft' : 'New Portfolio Post'}</Text>
            <TouchableOpacity onPress={close} disabled={busy} accessibilityRole="button" accessibilityLabel="Close composer">
              <Feather name="x" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sheetBody}>
            <View style={{ flexDirection: wide ? 'row' : 'column', gap: 20 }}>
            <View style={styles.column}>
            <Text style={styles.fieldLabel}>CAPTION</Text>
            <View style={styles.toolbar}>
              {([['B', 'Bold', '**'], ['I', 'Italic', '_'], ['U', 'Underline', '++']] as const).map(([symbol, label, marker]) => (
                <TouchableOpacity key={label} style={styles.toolbarBtn} onPress={() => insertText(marker, marker, label.toLowerCase())} disabled={preview} accessibilityRole="button" accessibilityLabel={label}>
                  <Text style={styles.boldIcon}>{symbol}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={styles.toolbarBtn} onPress={() => insertText('\n• ')} disabled={preview} accessibilityRole="button" accessibilityLabel="Bulleted list">
                <Feather name="list" color={colors.textMain} size={15} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.toolbarBtn} onPress={() => setPreview(!preview)} accessibilityRole="button" accessibilityLabel={preview ? 'Edit caption' : 'Preview caption'}>
                <Feather name={preview ? 'edit-2' : 'eye'} color={colors.textMain} size={15} />
              </TouchableOpacity>
              <View style={styles.divider} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.emojiList}>
                {['😊', '👍', '🎉', '🌟', '❤️', '👏', '🏫', '🎨', '📚', '✍️'].map(emoji => (
                  <TouchableOpacity key={emoji} style={styles.emojiBtn} onPress={() => insertText(emoji)} disabled={preview} accessibilityRole="button">
                    <Text style={styles.emojiText}>{emoji}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            {preview ? <View style={[styles.input, styles.captionInput]}><PortfolioCaption caption={caption} style={styles.bodyText} /></View> : (
              <TextInput
                value={caption} onChangeText={setCaption} onSelectionChange={(e) => setSelection(e.nativeEvent.selection)}
                placeholder="What did the class get up to today?" placeholderTextColor={colors.textDim}
                style={[styles.input, styles.captionInput]} maxLength={8000} multiline
              />
            )}

            <Text style={styles.fieldLabel}>TAG STUDENTS (OPTIONAL)</Text>
            <View style={styles.choices}>
              {students.filter((student) => studentIds.includes(student.id)).map((student) => (
                <TouchableOpacity key={student.id} style={styles.choice} onPress={() => setStudentIds((prev) => prev.filter((id) => id !== student.id))} accessibilityRole="button" accessibilityLabel={`Remove ${student.name} tag`}>
                  <Text style={styles.bodyText}>{student.name} ×</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={styles.choice} onPress={() => setShowStudents(!showStudents)} accessibilityRole="button" accessibilityState={{ expanded: showStudents }}>
                <Text style={styles.bodyText}>{showStudents ? 'Done' : '+ Add students'}</Text>
              </TouchableOpacity>
            </View>
            {showStudents && (
              <View style={styles.picker}>
                <TextInput style={styles.input} placeholder="Search class roster" placeholderTextColor={colors.textDim} value={studentSearch} onChangeText={setStudentSearch} />
                {classError ? <Text style={styles.errorText}>{classError}</Text> : !classData ? <ActivityIndicator color={colors.accentYellow} /> :
                  students.filter((student) => student.name.toLowerCase().includes(studentSearch.trim().toLowerCase())).map((student) => (
                    <TouchableOpacity
                      key={student.id} style={styles.pickerRow} accessibilityRole="checkbox" accessibilityLabel={student.name}
                      accessibilityState={{ checked: studentIds.includes(student.id) }}
                      onPress={() => setStudentIds((prev) => prev.includes(student.id) ? prev.filter((id) => id !== student.id) : [...prev, student.id])}
                    >
                      <Feather name={studentIds.includes(student.id) ? 'check-square' : 'square'} size={15} color={colors.accentYellow} />
                      <Text style={styles.bodyText}>{student.name}</Text>
                    </TouchableOpacity>
                  ))}
              </View>
            )}

            <Text style={[styles.fieldLabel, { marginTop: 12 }]}>FOLDER (OPTIONAL)</Text>
            {showCreateFolderInput ? (
              <View style={styles.createFolderRow}>
                <TextInput
                  value={newFolderName}
                  onChangeText={setNewFolderName}
                  placeholder="New folder name (e.g. Sports Day)"
                  placeholderTextColor={colors.textDim}
                  style={[styles.input, { flex: 1, height: 38 }]}
                />
                <TouchableOpacity style={styles.folderActionBtn} onPress={handleCreateFolder} disabled={creatingFolder}>
                  {creatingFolder ? <ActivityIndicator size="small" color={colors.accentYellow} /> : <Feather name="check" size={16} color={colors.accentYellow} />}
                </TouchableOpacity>
                <TouchableOpacity style={styles.folderActionBtn} onPress={() => setShowCreateFolderInput(false)}>
                  <Feather name="x" size={16} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.folderSelectRow}>
                <View style={[styles.selectContainer, { flex: 1 }]}>
                  {Platform.OS === 'web' ? (
                    <select
                      value={selectedFolderId || ''}
                      onChange={(e) => setSelectedFolderId(e.target.value || null)}
                      style={{
                        width: '100%',
                        background: colors.cardDark,
                        border: `1px solid ${colors.borderColor}`,
                        color: colors.textMain,
                        borderRadius: '4px',
                        padding: '10px 12px',
                        outline: 'none',
                        fontSize: '13.5px',
                        fontFamily: fonts.serif
                      }}
                    >
                      <option value="">Choose a folder...</option>
                      {folders.map(f => (
                        <option key={f.id} value={f.id}>{f.name}</option>
                      ))}
                    </select>
                  ) : <TouchableOpacity style={styles.pickerRow} onPress={() => setShowFolders(!showFolders)} accessibilityRole="button" accessibilityState={{ expanded: showFolders }}>
                    <Text style={styles.bodyText}>{folders.find((folder) => folder.id === selectedFolderId)?.name || 'Choose a folder...'}</Text>
                    <Feather name="chevron-down" size={15} color={colors.textMain} />
                  </TouchableOpacity>}
                </View>
                <TouchableOpacity style={styles.newFolderBtn} onPress={() => setShowCreateFolderInput(true)}>
                  <Feather name="plus" size={14} color="#241f16" />
                  <Text style={styles.newFolderBtnText}>New Folder</Text>
                </TouchableOpacity>
              </View>
            )}
            {showFolders && Platform.OS !== 'web' && !showCreateFolderInput && (
              <View style={styles.picker}>
                {[{ id: '', name: 'No folder' }, ...folders].map((folder) => (
                  <TouchableOpacity key={folder.id} style={styles.pickerRow} accessibilityRole="button" onPress={() => { setSelectedFolderId(folder.id || null); setShowFolders(false); }}>
                    <Text style={styles.bodyText}>{folder.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            </View>
            <View style={styles.column}>
            <Text style={styles.fieldLabel}>POST TYPE</Text>
            <View style={styles.choices}>
              {(['activity', 'announcement', 'project', 'skill', 'achievement'] as const).map((option) => (
                <TouchableOpacity key={option} accessibilityRole="radio" accessibilityState={{ checked: option === kind }} onPress={() => setKind(option)} style={[styles.choice, option === kind && styles.choiceActive]}>
                  <Text style={styles.optionText}>{option}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.fieldLabel}>LEARNING OUTCOMES (OPTIONAL)</Text>
            <View style={styles.folderSelectRow}>
              <TextInput style={[styles.input, { flex: 1 }]} value={newOutcome} onChangeText={setNewOutcome} maxLength={160} placeholder="Add a learning outcome" placeholderTextColor={colors.textDim} />
              <TouchableOpacity style={styles.choice} onPress={() => { if (!outcomes.includes(newOutcome.trim())) toggleOutcome(newOutcome); setNewOutcome(''); }} disabled={!newOutcome.trim() || outcomes.length >= 20} accessibilityRole="button"><Text style={styles.bodyText}>Add</Text></TouchableOpacity>
            </View>
            <View style={styles.choices}>
              {[...new Set([...outcomes, ...(classData?.learningOutcomes || [])])].map((outcome) => (
                <TouchableOpacity key={outcome} style={[styles.choice, outcomes.includes(outcome) && styles.choiceActive]} onPress={() => toggleOutcome(outcome)} accessibilityRole="checkbox" accessibilityState={{ checked: outcomes.includes(outcome) }}>
                  <Text style={styles.bodyText}>{outcome}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.fieldLabel}>VISIBILITY</Text>
            <View style={styles.choices}>
              {([['class', 'Class only', 'Class students, families and staff'], ['school', 'School staff', 'Teachers and school admins'], ['private', 'Private', 'Only you']] as const).map(([value, title, detail]) => (
                <TouchableOpacity key={value} style={[styles.choice, value === visibility && styles.choiceActive]} onPress={() => setVisibility(value)} accessibilityRole="radio" accessibilityState={{ checked: value === visibility }}>
                  <Text style={styles.boldIcon}>{title}</Text><Text style={styles.bodyText}>{detail}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>PHOTOS & VIDEOS</Text>
            {attachments.length > 0 && (
              <View style={styles.attachGrid}>
                {attachments.map((a, i) => (
                  <View key={`${a.url}-${i}`} style={styles.attachThumbWrap}>
                    {a.type === 'video' ? (
                      Platform.OS === 'web' ? (
                        <video src={a.url} controls preload="metadata" style={{ width: 120, height: 80, borderRadius: 8, backgroundColor: '#000' }} />
                      ) : (
                        <TouchableOpacity style={[styles.attachThumb, styles.videoThumb]} onPress={() => Linking.openURL(a.url).catch(() => setError('Could not open the video.'))} accessibilityRole="button" accessibilityLabel={`Preview ${a.name || 'video'}`}>
                          <Feather name="play" size={20} color={colors.textDim} />
                        </TouchableOpacity>
                      )
                    ) : (
                      <Image source={{ uri: a.url }} style={styles.attachThumb} />
                    )}
                    <TouchableOpacity
                      style={styles.removeBtn}
                      onPress={() => setAttachments((prev) => prev.filter((_, j) => j !== i))}
                      accessibilityRole="button" accessibilityLabel={`Remove ${a.name}`}
                    >
                      <Feather name="x" size={11} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
            <TouchableOpacity style={styles.attachBtn} onPress={pickFile} disabled={busy || attachments.length >= 10} accessibilityRole="button">
              {uploading ? <ActivityIndicator size="small" color={colors.accentYellow} /> : <Feather name="paperclip" size={14} color={colors.accentYellow} />}
              <Text style={styles.attachBtnText}>{uploading ? 'Uploading…' : 'Add photo or video (max 50 MB)'}</Text>
            </TouchableOpacity>
            </View>
            </View>

            {!!error && (
              <View style={styles.errorRow}>
                <Feather name="alert-circle" size={14} color={colors.accentRed} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}
          </ScrollView>

          <View style={styles.sheetFooter}>
            <TouchableOpacity style={[styles.footerBtn, styles.footerBtnOutline]} onPress={() => save('draft')} disabled={busy} accessibilityRole="button">
              <Text style={[styles.footerBtnText, { color: colors.textMuted }]}>{saving === 'draft' ? 'Saving…' : 'Save draft'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.footerBtn, { backgroundColor: colors.accentYellow }]} onPress={() => save('published')} disabled={busy} accessibilityRole="button">
              <Text style={[styles.footerBtnText, { color: colors.onPrimary }]}>{saving === 'published' ? 'Publishing…' : 'Publish'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function makeStyles(colors: AppColors) {
  return StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', padding: 16 },
    sheet: {
      width: '100%', maxWidth: 940, maxHeight: '92%', backgroundColor: colors.bgDark,
      borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderColor, overflow: 'hidden',
    },
    sheetHeader: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      padding: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.borderColor,
    },
    sheetTitle: { fontFamily: fonts.serif, fontSize: 16, fontWeight: '700', color: colors.textHeading },
    sheetBody: { padding: spacing.lg, gap: 6 },
    column: { flex: 1, minWidth: 0 },
    bodyText: { fontFamily: fonts.serif, fontSize: 13, color: colors.textMain },
    optionText: { fontFamily: fonts.serif, fontSize: 13, color: colors.textMain, textTransform: 'capitalize' },
    choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 5 },
    choice: { borderWidth: 1, borderColor: colors.borderColor, borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 7, backgroundColor: colors.cardDark },
    choiceActive: { borderColor: colors.accentYellow, backgroundColor: colors.accentYellow + '18' },
    picker: { gap: 4, paddingVertical: 8 },
    pickerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10 },
    fieldLabel: { fontFamily: fonts.serif, fontSize: 10.5, fontWeight: '700', letterSpacing: 0.6, color: colors.textDim, marginTop: 14, marginBottom: 6 },
    input: {
      fontFamily: fonts.serif, fontSize: 13.5, color: colors.textMain,
      backgroundColor: colors.cardDark, borderWidth: 1, borderColor: colors.borderColor,
      borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 10,
    },
    captionInput: { minHeight: 120, textAlignVertical: 'top', borderTopLeftRadius: 0, borderTopRightRadius: 0 },
    toolbar: { flexDirection: 'row', alignItems: 'center', gap: 5, padding: 8, backgroundColor: colors.cardDark, borderWidth: 1, borderColor: colors.borderColor, borderBottomWidth: 0, borderTopLeftRadius: radius.sm, borderTopRightRadius: radius.sm },
    toolbarBtn: { width: 28, height: 28, borderRadius: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bgDark, borderWidth: 1, borderColor: colors.borderColor },
    boldIcon: { color: colors.textMain, fontWeight: '800', fontSize: 13 },
    divider: { width: 1, height: 20, backgroundColor: colors.borderColor },
    emojiList: { flexDirection: 'row', gap: 6, alignItems: 'center' },
    emojiBtn: { padding: 4 },
    emojiText: { fontSize: 16 },
    attachGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
    attachThumbWrap: { position: 'relative' },
    attachThumb: { width: 72, height: 72, borderRadius: radius.sm, backgroundColor: colors.cardDark },
    videoThumb: { alignItems: 'center', justifyContent: 'center' },
    removeBtn: {
      position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: 9,
      backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center',
    },
    attachBtn: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 8, alignSelf: 'flex-start', marginTop: 8 },
    attachBtnText: { fontFamily: fonts.serif, fontSize: 12.5, fontWeight: '600', color: colors.accentYellow },
    errorRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 12 },
    errorText: { flex: 1, fontFamily: fonts.serif, fontSize: 12.5, color: colors.accentRed },
    sheetFooter: {
      flexDirection: 'row', gap: 10, justifyContent: 'flex-end',
      padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.borderColor,
    },
    footerBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.sm },
    footerBtnOutline: { borderWidth: 1, borderColor: colors.borderColor },
    footerBtnText: { fontFamily: fonts.serif, fontSize: 13, fontWeight: '700' },
    folderSelectRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    selectContainer: { borderWidth: 1, borderColor: colors.borderColor, borderRadius: radius.sm, overflow: 'hidden' },
    newFolderBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.accentYellow, paddingHorizontal: 12, paddingVertical: 10, borderRadius: radius.sm, height: 38 },
    newFolderBtnText: { fontFamily: fonts.serif, fontSize: 12, fontWeight: '700', color: '#241f16' },
    createFolderRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    folderActionBtn: { width: 38, height: 38, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.borderColor, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cardDark },
  });
}
