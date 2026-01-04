import React from 'react';
import MainScreen from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import { ChatProvider, useChat } from './context/ChatContext';
import LoginScreen from './components/LoginScreen';
import MediaViewerModal from './components/MediaViewerModal';

const AppContent: React.FC = () => {
    const { state, dispatch } = useChat();

    const backgroundUrl = state.isAuthenticated ? state.appBackgroundUrl : state.loginBackgroundUrl;

    return (
        <div className="relative h-full w-full font-sans antialiased overflow-hidden">
            {/* Background Image Layer */}
            <div 
                className="absolute inset-0 bg-cover bg-center transition-all duration-500"
                style={{ backgroundImage: `url('${backgroundUrl}')` }}
            />
            {/* Overlay for readability */}
            <div className="absolute inset-0 bg-black/20 dark:bg-black/40" />
            
            {/* Actual Content Layer */}
            <div className="relative z-10 h-full w-full">
                {state.isAuthenticated ? (
                    state.activeChatId ? <ChatWindow /> : <MainScreen />
                ) : (
                    <LoginScreen />
                )}
            </div>
            
            {/* Global Media Viewer */}
            {state.mediaViewerContent && (
                <MediaViewerModal 
                    content={state.mediaViewerContent} 
                    onClose={() => dispatch({ type: 'SET_MEDIA_VIEWER', payload: null })} 
                />
            )}
        </div>
    );
};

const App: React.FC = () => {
    return (
        <ChatProvider>
            <AppContent />
        </ChatProvider>
    );
};

export default App;
