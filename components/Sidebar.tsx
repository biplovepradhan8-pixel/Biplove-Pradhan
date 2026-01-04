
import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import ContactList from './ContactList';
import ProfileModal from './ProfileModal';
import AddContactModal from './AddContactModal';
import CreateGroupModal from './CreateGroupModal';
import SettingsModal from './SettingsModal';
import DraggableYouTubePlayer from './DraggableYouTubePlayer';
import NewsTicker from './NewsTicker';

const MainScreen: React.FC = () => {
    const { state } = useChat();
    const [isProfileModalOpen, setProfileModalOpen] = useState(false);
    const [isAddContactModalOpen, setAddContactModalOpen] = useState(false);
    const [isCreateGroupModalOpen, setCreateGroupModalOpen] = useState(false);
    const [isSettingsModalOpen, setSettingsModalOpen] = useState(false);
    const [showAddOptions, setShowAddOptions] = useState(false);
    const [youtubeVideoId, setYoutubeVideoId] = useState<string | null>(null);
    const [youtubeInput, setYoutubeInput] = useState('');
    const [showYoutubeInput, setShowYoutubeInput] = useState(false);

    const parseYoutubeUrl = (url: string) => {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };

    const handlePlayYouTube = () => {
        const videoId = parseYoutubeUrl(youtubeInput);
        if (videoId) {
            setYoutubeVideoId(videoId);
            setYoutubeInput('');
            setShowYoutubeInput(false);
        } else {
            alert('Invalid YouTube URL');
        }
    };


    return (
        <>
            <div className="flex flex-col h-full w-full bg-gray-50/80 dark:bg-gray-800/80 backdrop-blur-md">
                {/* Header */}
                <header className="p-4 border-b border-gray-200/50 dark:border-gray-700/50 flex items-center justify-between flex-shrink-0">
                    <div className="flex items-center cursor-pointer min-w-0" onClick={() => setProfileModalOpen(true)}>
                        <img src={state.userProfile.avatar} alt="My Avatar" className="w-10 h-10 rounded-full object-cover" />
                        <div className="ml-3 overflow-hidden">
                            <p className="text-md font-semibold text-gray-900 dark:text-white truncate">{state.userProfile.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{state.userProfile.status}</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <button
                            onClick={() => setShowYoutubeInput(!showYoutubeInput)}
                            className={`p-2 rounded-full transition-colors duration-200 ${showYoutubeInput ? 'bg-red-500 text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-200/50 dark:hover:bg-gray-700/50'}`}
                            aria-label="Play YouTube video"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg>
                        </button>
                         <button
                            onClick={() => setSettingsModalOpen(true)}
                            className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-200/50 dark:hover:bg-gray-700/50 rounded-full"
                            aria-label="Settings"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0 3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </button>
                    </div>
                </header>

                {/* News Ticker */}
                <NewsTicker />

                {/* YouTube Input */}
                {showYoutubeInput && (
                     <div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 flex items-center space-x-2 bg-gray-800 p-2 rounded-lg shadow-lg">
                        <input 
                            type="text" 
                            value={youtubeInput}
                            onChange={(e) => setYoutubeInput(e.target.value)}
                            placeholder="Paste YouTube URL"
                            className="bg-gray-700 text-white px-3 py-1 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button onClick={handlePlayYouTube} className="bg-blue-500 text-white px-3 py-1 rounded-md text-sm hover:bg-blue-600">Play</button>
                    </div>
                )}

                {/* Search Bar */}
                <div className="p-4 border-b border-gray-200/50 dark:border-gray-700/50 flex-shrink-0">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search..."
                            className="w-full pl-10 pr-4 py-2 bg-gray-200/70 dark:bg-gray-700/70 border border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-sm"
                        />
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Contact List */}
                <ContactList />

                {/* FAB */}
                <div className="absolute bottom-6 right-6">
                    {showAddOptions && (
                        <div className="flex flex-col items-center space-y-3 mb-3">
                             <button
                                onClick={() => { setCreateGroupModalOpen(true); setShowAddOptions(false); }}
                                className="bg-white dark:bg-gray-700 p-3 rounded-full shadow-lg hover:bg-gray-100 dark:hover:bg-gray-600"
                                aria-label="Create new group"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-700 dark:text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.225-1.264-.63-1.771M11 16v-2c0-.653.225-1.264.63-1.771m-5.26 3.542A3 3 0 017 18v2H2v-2a3 3 0 015.356-1.857M12 11a4 4 0 110-8 4 4 0 010 8z" />
                                </svg>
                            </button>
                            <button
                                onClick={() => { setAddContactModalOpen(true); setShowAddOptions(false); }}
                                className="bg-white dark:bg-gray-700 p-3 rounded-full shadow-lg hover:bg-gray-100 dark:hover:bg-gray-600"
                                aria-label="Add new contact"
                            >
                               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-700 dark:text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                                </svg>
                            </button>
                        </div>
                    )}
                     <button
                        onClick={() => setShowAddOptions(!showAddOptions)}
                        className="bg-blue-500 text-white p-4 rounded-full shadow-lg hover:bg-blue-600 transition-transform transform hover:scale-110"
                        aria-label="Add options"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 transition-transform duration-300 ${showAddOptions ? 'rotate-45' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                         </svg>
                    </button>
                </div>
            </div>

            {youtubeVideoId && <DraggableYouTubePlayer videoId={youtubeVideoId} onClose={() => setYoutubeVideoId(null)} />}
            {isProfileModalOpen && <ProfileModal onClose={() => setProfileModalOpen(false)} />}
            {isAddContactModalOpen && <AddContactModal onClose={() => setAddContactModalOpen(false)} />}
            {isCreateGroupModalOpen && <CreateGroupModal onClose={() => setCreateGroupModalOpen(false)} />}
            {isSettingsModalOpen && <SettingsModal onClose={() => setSettingsModalOpen(false)} />}
        </>
    );
};

export default MainScreen;