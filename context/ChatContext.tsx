
import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { UserProfile, Contact, Message, Group } from '../types';
import { useMockData } from '../hooks/useMockData';

const DEFAULT_BACKGROUND = 'https://picsum.photos/1200/800?blur=2';
const DEFAULT_APP_BACKGROUND = 'https://picsum.photos/seed/appbg/1200/800?grayscale';
const DEFAULT_LOGIN_BACKGROUND = 'https://picsum.photos/seed/loginbg/1200/800?grayscale&blur=1';

export const DEFAULTS = {
    DEFAULT_BACKGROUND,
    DEFAULT_APP_BACKGROUND,
    DEFAULT_LOGIN_BACKGROUND,
};

interface State {
    userProfile: UserProfile;
    contacts: Contact[];
    groups: Group[];
    messages: Message[];
    activeChatId: string | null;
    isAuthenticated: boolean;
    backgroundUrl: string;
    appBackgroundUrl: string;
    loginBackgroundUrl: string;
    mediaViewerContent: { src: string; type: 'image' | 'video' } | null;
    password?: string;
    pattern?: string;
}

type Action =
    | { type: 'SET_ACTIVE_CHAT'; payload: string | null }
    | { type: 'SEND_MESSAGE'; payload: Message }
    | { type: 'UPDATE_PROFILE'; payload: Partial<UserProfile> }
    | { type: 'ADD_CONTACT'; payload: Contact }
    | { type: 'EDIT_CONTACT'; payload: Contact }
    | { type: 'DELETE_CONTACT'; payload: string } // payload is contactId
    | { type: 'ADD_GROUP'; payload: Group }
    | { type: 'EDIT_GROUP'; payload: Group }
    | { type: 'LOGIN_SUCCESS' }
    | { type: 'LOGOUT' }
    | { type: 'SET_PASSWORD'; payload: string }
    | { type: 'SET_PATTERN'; payload: string }
    | { type: 'SET_BACKGROUND'; payload: string }
    | { type: 'SET_APP_BACKGROUND'; payload: string }
    | { type: 'SET_LOGIN_BACKGROUND'; payload: string }
    | { type: 'SET_MEDIA_VIEWER', payload: { src: string; type: 'image' | 'video' } | null };

const ChatContext = createContext<{ state: State; dispatch: React.Dispatch<Action> } | undefined>(undefined);

const chatReducer = (state: State, action: Action): State => {
    switch (action.type) {
        case 'SET_ACTIVE_CHAT':
            return { ...state, activeChatId: action.payload };
        case 'SEND_MESSAGE':
            return { ...state, messages: [...state.messages, action.payload] };
        case 'UPDATE_PROFILE':
            return { ...state, userProfile: { ...state.userProfile, ...action.payload } };
        case 'ADD_CONTACT':
            return { ...state, contacts: [...state.contacts, action.payload] };
        case 'EDIT_CONTACT':
            return {
                ...state,
                contacts: state.contacts.map(c => c.id === action.payload.id ? action.payload : c)
            };
        case 'DELETE_CONTACT':
            return {
                ...state,
                contacts: state.contacts.filter(c => c.id !== action.payload),
                messages: state.messages.filter(m => m.chatId !== action.payload),
                activeChatId: state.activeChatId === action.payload ? null : state.activeChatId,
            };
        case 'ADD_GROUP':
            return { ...state, groups: [...state.groups, action.payload] };
        case 'EDIT_GROUP':
            return {
                ...state,
                groups: state.groups.map(g => g.id === action.payload.id ? action.payload : g)
            };
        case 'LOGIN_SUCCESS':
            return { ...state, isAuthenticated: true };
        case 'LOGOUT':
            return { ...state, isAuthenticated: false, activeChatId: null };
        case 'SET_PASSWORD':
            localStorage.setItem('chat-app-password', action.payload);
            return { ...state, password: action.payload };
        case 'SET_PATTERN':
             localStorage.setItem('chat-app-pattern', action.payload);
            return { ...state, pattern: action.payload };
        case 'SET_BACKGROUND':
            localStorage.setItem('chat-app-background', action.payload);
            return { ...state, backgroundUrl: action.payload };
        case 'SET_APP_BACKGROUND':
            localStorage.setItem('chat-app-app-background', action.payload);
            return { ...state, appBackgroundUrl: action.payload };
        case 'SET_LOGIN_BACKGROUND':
            localStorage.setItem('chat-app-login-background', action.payload);
            return { ...state, loginBackgroundUrl: action.payload };
        case 'SET_MEDIA_VIEWER':
            return { ...state, mediaViewerContent: action.payload };
        default:
            return state;
    }
};

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { userProfile, contacts: mockContacts, messages: mockMessages, groups: mockGroups } = useMockData();
    
    const loadInitialState = () => {
        const storedContacts = localStorage.getItem('chat-app-contacts');
        const storedGroups = localStorage.getItem('chat-app-groups');
        const storedMessages = localStorage.getItem('chat-app-messages');

        const contacts = storedContacts ? JSON.parse(storedContacts) : mockContacts;
        const groups = storedGroups ? JSON.parse(storedGroups) : mockGroups;
        const messages = storedMessages 
            ? JSON.parse(storedMessages).map((m: Message) => ({ ...m, timestamp: new Date(m.timestamp) })) 
            : mockMessages;
        
        if (!storedContacts) localStorage.setItem('chat-app-contacts', JSON.stringify(contacts));
        if (!storedGroups) localStorage.setItem('chat-app-groups', JSON.stringify(groups));
        if (!storedMessages) localStorage.setItem('chat-app-messages', JSON.stringify(messages));

        return { contacts, groups, messages };
    };

    const { contacts, groups, messages } = loadInitialState();
    
    const initialState: State = {
        userProfile,
        contacts,
        groups,
        messages,
        activeChatId: null,
        isAuthenticated: false,
        backgroundUrl: localStorage.getItem('chat-app-background') || DEFAULTS.DEFAULT_BACKGROUND,
        appBackgroundUrl: localStorage.getItem('chat-app-app-background') || DEFAULTS.DEFAULT_APP_BACKGROUND,
        loginBackgroundUrl: localStorage.getItem('chat-app-login-background') || DEFAULTS.DEFAULT_LOGIN_BACKGROUND,
        mediaViewerContent: null,
        password: localStorage.getItem('chat-app-password') || 'bipLove@1',
        pattern: localStorage.getItem('chat-app-pattern') || '0125876', // 'Z' shape
    };
    
    const [state, dispatch] = useReducer(chatReducer, initialState);

    useEffect(() => {
        localStorage.setItem('chat-app-contacts', JSON.stringify(state.contacts));
        localStorage.setItem('chat-app-groups', JSON.stringify(state.groups));
        localStorage.setItem('chat-app-messages', JSON.stringify(state.messages));
    }, [state.contacts, state.groups, state.messages]);

    return (
        <ChatContext.Provider value={{ state, dispatch }}>
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => {
    const context = useContext(ChatContext);
    if (context === undefined) {
        throw new Error('useChat must be be used within a ChatProvider');
    }
    return context;
};