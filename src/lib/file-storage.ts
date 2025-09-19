import fs from 'fs';
import path from 'path';
import { Event, Participant, User, EventMaster, Participation } from '@/types/database';

interface PersistentData {
  users: User[];
  events: Event[];
  participants: Participant[];
  event_masters: EventMaster[];
  participations: Participation[];
  lastUpdated: string;
}

const isServer = typeof window === 'undefined';
const isProduction = process.env.NODE_ENV === 'production';
let isFileStorageEnabled = isServer && !isProduction;

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'persistent_data.json');

if (isFileStorageEnabled) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (error) {
    console.error('Failed to initialise file storage directory', error);
    isFileStorageEnabled = false;
  }
}

let persistentData: PersistentData = {
  users: [],
  events: [],
  participants: [],
  event_masters: [],
  participations: [],
  lastUpdated: new Date().toISOString()
};

export function loadPersistentData(): PersistentData {
  if (!isServer) {
    return persistentData;
  }

  if (!isFileStorageEnabled) {
    if (isProduction) {
      console.log('File storage is disabled in production environments');
    }
    return persistentData;
  }

  try {
    if (fs.existsSync(DATA_FILE)) {
      const fileContent = fs.readFileSync(DATA_FILE, 'utf8');
      const loadedData = JSON.parse(fileContent);
      persistentData = { ...persistentData, ...loadedData };
      console.log('Loaded persistent data from file storage:', DATA_FILE);
      console.log(`- Users: ${persistentData.users.length}`);
      console.log(`- Events: ${persistentData.events.length}`);
      console.log(`- Event masters: ${persistentData.event_masters.length}`);
      console.log(`- Participants: ${persistentData.participants.length}`);
      console.log(`- Participations: ${persistentData.participations.length}`);
    } else {
      console.log('Persistent data file missing. Creating a new one.');
      savePersistentData(persistentData);
    }
  } catch (error) {
    console.error('Failed to load persistent data from file storage', error);
  }

  return persistentData;
}

export function savePersistentData(data: PersistentData): void {
  if (!isServer || !isFileStorageEnabled) {
    return;
  }

  try {
    data.lastUpdated = new Date().toISOString();
    const fileContent = JSON.stringify(data, null, 2);
    fs.writeFileSync(DATA_FILE, fileContent, 'utf8');
    console.log('Saved persistent data to file storage:', DATA_FILE);
  } catch (error) {
    console.error('Failed to save persistent data to file storage', error);
  }
}

export function updateUsers(users: User[]): void {
  persistentData.users = users;
  savePersistentData(persistentData);
}

export function updateEvents(events: Event[]): void {
  persistentData.events = events;
  savePersistentData(persistentData);
}

export function updateParticipants(participants: Participant[]): void {
  persistentData.participants = participants;
  savePersistentData(persistentData);
}

export function updateEventMasters(eventMasters: EventMaster[]): void {
  persistentData.event_masters = eventMasters;
  savePersistentData(persistentData);
}

export function updateParticipations(participations: Participation[]): void {
  persistentData.participations = participations;
  savePersistentData(persistentData);
}

export function getPersistentData(): PersistentData {
  return loadPersistentData();
}

export const fileStorageMeta = {
  isEnabled: isFileStorageEnabled,
  dataFilePath: isFileStorageEnabled ? DATA_FILE : null
};

const fileStorageApi = {
  load: loadPersistentData,
  save: savePersistentData,
  updateUsers,
  updateEvents,
  updateParticipants,
  updateEventMasters,
  updateParticipations,
  getData: getPersistentData,
  meta: fileStorageMeta
};

export default fileStorageApi;
