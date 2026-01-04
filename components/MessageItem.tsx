import React from 'react';
import { Message, Contact } from '../types';
import { useChat } from '../context/ChatContext';
import AudioPlayer from './AudioPlayer';

interface MessageItemProps {
    message: Message;
    isGroupChat: boolean;
    contactAvatar?: string;
}

const DownloadButton: React.FC<{ href: string; fileName?: string; }> = ({ href, fileName }) => (
    <a
        href={href}
        download={fileName || 'download'}
        className="absolute bottom-1 right-1 bg-black bg-opacity-50 p-1.5 rounded-full text-white hover:bg-opacity-75 transition-opacity opacity-0 group-hover:opacity-100"
        aria-label="Download"
        onClick={(e) => e.stopPropagation()} 
    >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
    </a>
);


const MessageItem: React.FC<MessageItemProps> = ({ message, isGroupChat, contactAvatar }) => {
    const { state, dispatch } = useChat();
    const isMe = message.senderId === state.userProfile.id;

    let sender: Contact | undefined;
    if (isGroupChat && !isMe) {
        sender = state.contacts.find(c => c.id === message.senderId);
    }
    
    const renderContent = () => {
        switch (message.type) {
            case 'text':
                return <p className="text-sm break-words">{message.content}</p>;
            case 'image':
                return (
                    <div className="relative group cursor-pointer" onClick={() => dispatch({ type: 'SET_MEDIA_VIEWER', payload: { src: message.content, type: 'image' } })}>
                        <img src={message.content} alt={message.fileName || "sent image"} className="rounded-lg max-w-xs" />
                        <DownloadButton href={message.content} fileName={message.fileName} />
                    </div>
                );
            case 'audio':
                return (
                    <div className="relative group w-64">
                        <AudioPlayer src={message.content} />
                        <DownloadButton href={message.content} fileName={message.fileName} />
                    </div>
                );
            case 'video':
                 return (
                    <div className="relative group cursor-pointer" onClick={() => dispatch({ type: 'SET_MEDIA_VIEWER', payload: { src: message.content, type: 'video' } })}>
                        <video src={message.content} className="rounded-lg max-w-xs" preload="metadata" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-lg">
                           <div className="w-12 h-12 bg-white/80 rounded-full flex items-center justify-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-800" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                                </svg>
                           </div>
                        </div>
                        <DownloadButton href={message.content} fileName={message.fileName} />
                    </div>
                );
            case 'file':
                return (
                    <div className="flex items-center gap-3 p-2 bg-gray-100 dark:bg-gray-600 rounded-lg">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-500 dark:text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                        <div className="overflow-hidden">
                             <p className="text-sm font-medium truncate">{message.fileName || 'File'}</p>
                             <a
                                href={message.content}
                                download={message.fileName || 'download'}
                                className="text-xs text-blue-500 hover:underline"
                                onClick={(e) => e.stopPropagation()}
                            >
                                Download
                            </a>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    }

    const avatarUrl = isMe ? state.userProfile.avatar : (sender ? sender.avatar : contactAvatar);

    return (
        <div className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}>
            {!isMe && <img src={avatarUrl} alt="Sender Avatar" className="w-8 h-8 rounded-full object-cover self-start" />}
            <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                 {isGroupChat && !isMe && sender && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 px-2">{sender.name}</p>
                )}
                <div className={`max-w-md p-3 rounded-2xl shadow-md ${
                    isMe
                        ? 'bg-blue-500 text-white rounded-br-none'
                        : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none'
                }`}>
                    {renderContent()}
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 px-1">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
            </div>
            {isMe && <img src={state.userProfile.avatar} alt="My Avatar" className="w-8 h-8 rounded-full object-cover self-start" />}
        </div>
    );
};

export default MessageItem;
