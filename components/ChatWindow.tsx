import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import { Message, MessageType, Contact } from '../types';
import MessageItem from './MessageItem';
import EditContactModal from './EditContactModal';
import EditGroupModal from './EditGroupModal';
import CallModal from './CallModal';

const ChatWindow: React.FC = () => {
    const { state, dispatch } = useChat();
    const [message, setMessage] = useState('');
    const [isEditing, setEditing] = useState(false);
    const [call, setCall] = useState<{ type: 'audio' | 'video', active: boolean }>({ type: 'audio', active: false });

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const activeChat = state.contacts.find(c => c.id === state.activeChatId) || state.groups.find(g => g.id === state.activeChatId);
    const isGroupChat = activeChat && 'members' in activeChat;
    const chatMessages = state.messages.filter(m => m.chatId === state.activeChatId);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
      scrollToBottom();
    }, [chatMessages, state.activeChatId]);

    const handleSendMessage = (type: MessageType, content: string, fileName?: string) => {
        if (!content.trim() || !state.activeChatId) return;

        const newMessage: Message = {
            id: `msg-${Date.now()}`,
            chatId: state.activeChatId,
            senderId: state.userProfile.id,
            type,
            content,
            timestamp: new Date(),
            fileName,
        };
        dispatch({ type: 'SEND_MESSAGE', payload: newMessage });
        if (type === 'text') setMessage('');
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const fileUrl = URL.createObjectURL(file);
            let type: MessageType = 'file';

            if (file.type.startsWith('image/')) {
                type = 'image';
            } else if (file.type.startsWith('video/')) {
                type = 'video';
            } else if (file.type.startsWith('audio/')) {
                type = 'audio';
            }
            
            handleSendMessage(type, fileUrl, file.name);
        }
        e.target.value = ''; // Allow selecting the same file again
    };

    if (!activeChat) {
        return <div className="flex-1" />;
    }

    return (
        <>
            <div className="flex-1 flex flex-col h-full">
                {/* Chat Header */}
                <header className="flex items-center justify-between p-3 bg-gray-50/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-gray-200/50 dark:border-gray-700/50 flex-shrink-0">
                    <div className="flex items-center min-w-0">
                        <button 
                            onClick={() => dispatch({ type: 'SET_ACTIVE_CHAT', payload: null })}
                            className="p-2 -ml-2 mr-2 text-gray-500 dark:text-gray-400 hover:bg-gray-200/50 dark:hover:bg-gray-700/50 rounded-full"
                            aria-label="Back to chats"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                        </button>
                        <div className="flex items-center cursor-pointer min-w-0" onClick={() => setEditing(true)}>
                            <img src={activeChat.avatar} alt={activeChat.name} className="w-10 h-10 rounded-full object-cover" />
                            <div className="ml-3 overflow-hidden">
                                <p className="text-md font-semibold text-gray-900 dark:text-white truncate">{activeChat.name}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                    {isGroupChat ? `${activeChat.members.length} members` : (activeChat as Contact).status}
                                </p>
                            </div>
                        </div>
                    </div>
                     {!isGroupChat && (
                        <div className="flex items-center space-x-1 flex-shrink-0">
                            <button onClick={() => setCall({type: 'video', active: true})} className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-200/50 dark:hover:bg-gray-700/50 rounded-full transition-colors duration-200" aria-label="Video Call">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                            </button>
                            <button onClick={() => setCall({type: 'audio', active: true})} className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-200/50 dark:hover:bg-gray-700/50 rounded-full transition-colors duration-200" aria-label="Audio Call">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                            </button>
                        </div>
                    )}
                </header>

                {/* Messages Area */}
                <main className="flex-1 p-4 overflow-y-auto bg-cover bg-center" style={{ backgroundImage: `url('${state.backgroundUrl}')` }}>
                    <div className="space-y-4">
                        {chatMessages.map(msg => <MessageItem key={msg.id} message={msg} isGroupChat={isGroupChat} contactAvatar={!isGroupChat ? activeChat.avatar : undefined} />)}
                    </div>
                    <div ref={messagesEndRef} />
                </main>

                {/* Message Input */}
                <footer className="p-4 bg-gray-50/80 dark:bg-gray-800/80 backdrop-blur-md border-t border-gray-200/50 dark:border-gray-700/50 flex-shrink-0">
                    <div className="flex items-center bg-white/70 dark:bg-gray-700/70 rounded-full px-2">
                        <input type="file" id="attachment-upload" className="hidden" onChange={handleFileChange} />
                        <label htmlFor="attachment-upload" className="p-2 text-gray-500 dark:text-gray-400 hover:text-blue-500 cursor-pointer">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                            </svg>
                        </label>
                        <input
                            type="text"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage('text', message)}
                            placeholder="Type a message..."
                            className="flex-1 py-3 px-2 bg-transparent focus:outline-none text-gray-900 dark:text-white"
                        />
                        <button onClick={() => handleSendMessage('text', message)} className="p-3 text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors duration-200 disabled:opacity-50" disabled={!message.trim()}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.428A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
                        </button>
                    </div>
                </footer>
            </div>

            {isEditing && !isGroupChat && <EditContactModal contact={activeChat as Contact} onClose={() => setEditing(false)} />}
            {isEditing && isGroupChat && <EditGroupModal group={activeChat} onClose={() => setEditing(false)} />}
            {call.active && !isGroupChat && <CallModal contact={activeChat as Contact} type={call.type} onClose={() => setCall({ ...call, active: false })} />}
        </>
    );
};

export default ChatWindow;
