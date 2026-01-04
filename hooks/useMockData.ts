
import { UserProfile, Contact, Message, Group } from '../types';

export const useMockData = () => {
    const userProfile: UserProfile = {
        id: 'user-me',
        name: 'Alex Ray',
        avatar: 'https://picsum.photos/seed/user/200',
        status: "🚀 Exploring new horizons!",
        phone: "+15550101",
        email: "alex.ray@example.com"
    };

    const contacts: Contact[] = [
        { id: 'contact-1', name: 'Jane Doe', phone: '+1 555-0102', avatar: 'https://picsum.photos/seed/contact1/200', status: 'At the movies' },
        { id: 'contact-2', name: 'John Smith', phone: '+1 555-0103', avatar: 'https://picsum.photos/seed/contact2/200', status: 'Coding away...' },
        { id: 'contact-3', name: 'Emily White', phone: '+1 555-0104', avatar: 'https://picsum.photos/seed/contact3/200', status: 'Available' },
    ];

    const groups: Group[] = [
        { id: 'group-1', name: 'Project Team', avatar: 'https://picsum.photos/seed/group1/200', members: ['contact-1', 'contact-2'] }
    ];

    const messages: Message[] = [
        { id: 'msg-1', chatId: 'contact-1', senderId: 'contact-1', type: 'text', content: 'Hey, how are you doing?', timestamp: new Date(Date.now() - 1000 * 60 * 5) },
        { id: 'msg-2', chatId: 'contact-1', senderId: 'user-me', type: 'text', content: 'I am good, thanks for asking! How about you?', timestamp: new Date(Date.now() - 1000 * 60 * 4) },
        { id: 'msg-3', chatId: 'contact-1', senderId: 'contact-1', type: 'text', content: 'Doing great! Just wanted to check in.', timestamp: new Date(Date.now() - 1000 * 60 * 3) },
        { id: 'msg-4', chatId: 'contact-2', senderId: 'contact-2', type: 'text', content: 'Did you see the latest project update?', timestamp: new Date(Date.now() - 1000 * 60 * 10) },
        { id: 'msg-5', chatId: 'contact-2', senderId: 'user-me', type: 'text', content: 'Yes, it looks amazing!', timestamp: new Date(Date.now() - 1000 * 60 * 9) },
        { id: 'msg-6', chatId: 'group-1', senderId: 'contact-1', type: 'text', content: 'Hey team, meeting in 5!', timestamp: new Date(Date.now() - 1000 * 60 * 2) },
        { id: 'msg-7', chatId: 'group-1', senderId: 'user-me', type: 'text', content: 'On my way!', timestamp: new Date(Date.now() - 1000 * 60 * 1) },
    ];
    
    return { userProfile, contacts, messages, groups };
};