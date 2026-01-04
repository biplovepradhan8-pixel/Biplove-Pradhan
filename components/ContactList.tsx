
import React from 'react';
import { useChat } from '../context/ChatContext';
import { Message, Contact, Group } from '../types';

const ContactList: React.FC = () => {
    const { state, dispatch } = useChat();
    const { contacts, groups, messages, activeChatId } = state;

    const getLastMessage = (chatId: string): Message | undefined => {
        const chatMessages = messages.filter(m => m.chatId === chatId);
        return chatMessages.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0];
    };
    
    const allChats = [...contacts, ...groups].sort((a, b) => {
        const lastMessageA = getLastMessage(a.id);
        const lastMessageB = getLastMessage(b.id);
        if (!lastMessageA) return 1;
        if (!lastMessageB) return -1;
        return lastMessageB.timestamp.getTime() - lastMessageA.timestamp.getTime();
    });

    const getSenderName = (message: Message): string => {
        if(message.senderId === state.userProfile.id) return "You";
        const sender = contacts.find(c => c.id === message.senderId);
        return sender ? sender.name.split(' ')[0] : "Someone";
    }

    return (
        <div className="flex-1 overflow-y-auto">
            {allChats.map(chat => {
                const lastMessage = getLastMessage(chat.id);
                const isGroup = 'members' in chat;

                return (
                    <div
                        key={chat.id}
                        className={`flex items-center p-4 cursor-pointer transition-colors duration-200 ${
                            activeChatId === chat.id
                                ? 'bg-blue-100 dark:bg-blue-900/50'
                                : 'hover:bg-gray-200 dark:hover:bg-gray-700'
                        }`}
                        onClick={() => dispatch({ type: 'SET_ACTIVE_CHAT', payload: chat.id })}
                    >
                        <img src={chat.avatar} alt={chat.name} className="w-12 h-12 rounded-full object-cover" />
                        <div className="ml-4 flex-1 overflow-hidden">
                            <div className="flex justify-between items-center">
                                <p className="text-md font-semibold text-gray-900 dark:text-white truncate">{chat.name}</p>
                                {lastMessage && (
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {lastMessage.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                )}
                            </div>
                            {lastMessage && (
                                <p className="text-sm text-gray-600 dark:text-gray-300 truncate">
                                    {isGroup ? `${getSenderName(lastMessage)}: ` : (lastMessage.senderId === state.userProfile.id && 'You: ')}
                                    {lastMessage.type === 'text' ? lastMessage.content : `[${lastMessage.type.charAt(0).toUpperCase() + lastMessage.type.slice(1)}]`}
                                </p>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default ContactList;
