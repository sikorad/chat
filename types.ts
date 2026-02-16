
export interface Message {
  id: string;
  uid: string;
  name: string;
  email: string;
  text: string;
  timestamp: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  isAdmin?: boolean;
}
