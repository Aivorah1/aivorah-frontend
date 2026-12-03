import { USE_LOCAL_SERVICES } from './localServices';
import { Platform } from 'react-native';

// Timetable & Resources microservice (aivorah-timetable-resources-service).
declare const __DEV__: boolean;

const LIVE_SERVICE = 'https://aivorah-timetable-resources-service-fzg3.onrender.com';

// EXPO_PUBLIC_TIMETABLE_URL points only this service elsewhere (e.g. a local copy),
// like EXPO_PUBLIC_SCHOOL_ADMIN_URL does for the school-admin service.
const TIMETABLE_RESOURCES_SERVER_URL =
  process.env.EXPO_PUBLIC_TIMETABLE_URL || (USE_LOCAL_SERVICES ? 'http://localhost:3021' : LIVE_SERVICE);

export default TIMETABLE_RESOURCES_SERVER_URL;
