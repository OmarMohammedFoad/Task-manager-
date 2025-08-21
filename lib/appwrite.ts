import { Account, Client, Databases } from "react-native-appwrite";

export const client = new Client();

client
  .setEndpoint(process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!);

export const account = new Account(client);
export const database = new Databases(client);
export { ID } from "appwrite";
export const DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_DB_ID;
export const HABITS_COLLECTION_ID =
  process.env.EXPO_PUBLIC_APPWRITE_Habits_Collection_ID;
  export const HABIT_COMPLETION_ID = process.env.EXPO_PUBLIC_APPWRITE_HABITS_COMPLETION_COLLETCTION_ID
