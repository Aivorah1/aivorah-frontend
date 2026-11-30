// Phones (Android / iOS) turn speech into text by uploading the recorded clip to
// the learning-paths service. /read-aloud/transcribe is signed-in only, so the
// upload must carry the student's Firebase token (it used to go without one and
// every clip came back 401: AI Teacher on phones never heard the student).
import { transcribeClip } from '../useSpeechToText';
import { authHeader } from '../../services/authHeader';

jest.mock('../../services/authHeader', () => ({
  authHeader: jest.fn(async () => ({ Authorization: 'Bearer student-token' })),
}));

const fetchMock = jest.fn();
beforeEach(() => {
  fetchMock.mockReset();
  (global as any).fetch = fetchMock;
  (authHeader as jest.Mock).mockClear();
});

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });

test('uploads the clip with the signed-in student\'s token and returns the text', async () => {
  fetchMock.mockResolvedValueOnce(ok({ transcript: '  what is lcm  ' }));
  await expect(transcribeClip('file:///cache/rec-1.m4a')).resolves.toBe('what is lcm');
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toMatch(/\/read-aloud\/transcribe$/);
  expect(init.method).toBe('POST');
  expect(init.headers).toEqual({ Authorization: 'Bearer student-token' });
  // fetch must set the multipart boundary itself.
  expect(init.headers['Content-Type']).toBeUndefined();
  expect(init.body).toBeInstanceOf(FormData);
});

test('a rejected upload (e.g. 401) is an error, not an empty answer', async () => {
  fetchMock.mockResolvedValueOnce({ ok: false, status: 401, json: async () => ({ error: 'Missing or malformed Authorization header' }) });
  await expect(transcribeClip('file:///cache/rec-2.m4a')).rejects.toThrow('transcribe 401');
});

test('signed out: nothing is uploaded', async () => {
  (authHeader as jest.Mock).mockRejectedValueOnce(new Error('Not signed in.'));
  await expect(transcribeClip('file:///cache/rec-3.m4a')).rejects.toThrow('Not signed in.');
  expect(fetchMock).not.toHaveBeenCalled();
});

test('nothing heard comes back as empty text', async () => {
  fetchMock.mockResolvedValueOnce(ok({}));
  await expect(transcribeClip('file:///cache/rec-4.m4a')).resolves.toBe('');
});
