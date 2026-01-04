


export interface UserProfile {
    id: string;
    name: string;
    avatar: string;
    status: string;
    phone: string;
    email?: string;
}

export interface Contact {
    id:string;
    name: string;
    phone: string;
    avatar: string;
    status: string;
}

export interface Group {
    id: string;
    name: string;
    avatar: string;
    members: string[]; // array of contact IDs
}

export type MessageType = 'text' | 'audio' | 'video' | 'image' | 'file';

export interface Message {
    id: string;
    chatId: string; // Can be a contactId or groupId
    senderId: string; // The ID of the user or contact who sent the message
    type: MessageType;
    content: string; // for text, this is the message. for media, this is a URL.
    timestamp: Date;
    fileName?: string; // Original name of the uploaded file
}

export type CallType = 'audio' | 'video';

export interface Call {
    contact: Contact;
    type: CallType;
    status: 'outgoing' | 'incoming' | 'active' | 'ended';
}

export interface NewsArticle {
    title: string;
    url: string;
}
