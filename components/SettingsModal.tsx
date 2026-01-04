import React, { useState, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import PatternLock from './PatternLock';

interface SettingsModalProps {
    onClose: () => void;
}

const PREDEFINED_CHAT_BACKGROUNDS = [
    'https://picsum.photos/seed/bg1/1200/800',
    'https://picsum.photos/seed/bg2/1200/800',
    'https://picsum.photos/seed/bg3/1200/800',
    'https://picsum.photos/seed/bg4/1200/800',
];
const DEFAULT_CHAT_BACKGROUND = 'https://picsum.photos/1200/800?blur=2';

const PREDEFINED_APP_BACKGROUNDS = [
    'https://picsum.photos/seed/appbg1/1200/800',
    'https://picsum.photos/seed/appbg2/1200/800',
    'https://picsum.photos/seed/appbg3/1200/800',
    'https://picsum.photos/seed/appbg4/1200/800',
];
const DEFAULT_APP_BACKGROUND = 'https://picsum.photos/seed/appbg/1200/800?grayscale';

const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
    const { state, dispatch } = useChat();
    const chatBackgroundFileInputRef = useRef<HTMLInputElement>(null);
    const appBackgroundFileInputRef = useRef<HTMLInputElement>(null);
    
    // Password change state
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    // Pattern change state
    type PatternStep = 'verify' | 'new' | 'confirm';
    const [patternStep, setPatternStep] = useState<PatternStep>('verify');
    const [newPattern, setNewPattern] = useState<string>('');
    const [patternError, setPatternError] = useState('');
    const [patternSuccess, setPatternSuccess] = useState('');
    const [patternKey, setPatternKey] = useState(Date.now());
    
    const handlePasswordSave = (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');
        
        if (currentPassword !== state.password) {
            return setPasswordError('Current password is incorrect.');
        }
        if (!newPassword || newPassword.length < 6) {
             return setPasswordError('New password must be at least 6 characters.');
        }
        if (newPassword !== confirmPassword) {
            return setPasswordError('New passwords do not match.');
        }
        
        dispatch({ type: 'SET_PASSWORD', payload: newPassword });
        setPasswordSuccess('Password updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => setPasswordSuccess(''), 2000);
    };

    const getPatternPrompt = () => {
        switch(patternStep) {
            case 'verify': return 'Draw your current pattern';
            case 'new': return 'Draw your new pattern';
            case 'confirm': return 'Confirm your new pattern';
        }
    }

    const resetPatternChange = () => {
        setPatternStep('verify');
        setNewPattern('');
        setPatternError('');
        setPatternKey(Date.now());
    }
    
    const handlePatternComplete = (pattern: number[]) => {
        const patternStr = pattern.join('');
        setPatternError('');
        setPatternSuccess('');

        if (patternStep === 'verify') {
            if (patternStr === state.pattern) {
                setPatternStep('new');
                setPatternKey(Date.now());
            } else {
                setPatternError('Incorrect pattern. Please try again.');
                setTimeout(() => resetPatternChange(), 800);
            }
        } else if (patternStep === 'new') {
            setNewPattern(patternStr);
            setPatternStep('confirm');
            setPatternKey(Date.now());
        } else if (patternStep === 'confirm') {
            if (patternStr === newPattern) {
                dispatch({ type: 'SET_PATTERN', payload: patternStr });
                setPatternSuccess('Pattern updated successfully!');
                setTimeout(() => {
                    setPatternSuccess('');
                    resetPatternChange();
                }, 2000);
            } else {
                setPatternError("Patterns don't match. Please try again.");
                setPatternStep('new');
                setNewPattern('');
                 setTimeout(() => {
                    setPatternError('');
                    setPatternKey(Date.now());
                }, 800);
            }
        }
    };

    const handleChatBackgroundChange = (url: string) => {
        dispatch({ type: 'SET_BACKGROUND', payload: url });
    };

    const handleAppBackgroundChange = (url: string) => {
        dispatch({ type: 'SET_APP_BACKGROUND', payload: url });
    };
    
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target && typeof event.target.result === 'string') {
                    callback(event.target.result);
                }
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleLogout = () => {
        dispatch({ type: 'LOGOUT' });
        onClose(); // Close the modal as the user is logged out
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md m-4 flex flex-col max-h-[90vh]">
                <div className='flex justify-between items-center mb-4'>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h2>
                    <button onClick={onClose} className="p-1 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                <div className="overflow-y-auto space-y-6 pr-2">
                    {/* Change App Background Section */}
                    <div className="space-y-4 p-4 border rounded-lg dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Change App Background</h3>
                        <div className="grid grid-cols-2 gap-2">
                            {PREDEFINED_APP_BACKGROUNDS.map(url => (
                                <button key={url} onClick={() => handleAppBackgroundChange(url)} className={`relative rounded-md overflow-hidden aspect-video focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${state.appBackgroundUrl === url ? 'ring-2 ring-blue-500' : ''}`}>
                                    <img src={url} alt="App background option" className="w-full h-full object-cover" />
                                    {state.appBackgroundUrl === url && <div className="absolute inset-0 bg-blue-500 bg-opacity-50 flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg></div>}
                                </button>
                            ))}
                        </div>
                        <div className="flex space-x-2 mt-2">
                            <input type="file" accept="image/*" ref={appBackgroundFileInputRef} onChange={(e) => handleFileUpload(e, handleAppBackgroundChange)} className="hidden" />
                            <button onClick={() => appBackgroundFileInputRef.current?.click()} className="flex-1 text-sm px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">
                                Upload Custom
                            </button>
                            <button onClick={() => handleAppBackgroundChange(DEFAULT_APP_BACKGROUND)} className="text-sm px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">
                                Reset
                            </button>
                        </div>
                    </div>

                    {/* Change Chat Background Section */}
                    <div className="space-y-4 p-4 border rounded-lg dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Change Chat Background</h3>
                        <div className="grid grid-cols-2 gap-2">
                            {PREDEFINED_CHAT_BACKGROUNDS.map(url => (
                                <button key={url} onClick={() => handleChatBackgroundChange(url)} className={`relative rounded-md overflow-hidden aspect-video focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${state.backgroundUrl === url ? 'ring-2 ring-blue-500' : ''}`}>
                                    <img src={url} alt="Background option" className="w-full h-full object-cover" />
                                    {state.backgroundUrl === url && <div className="absolute inset-0 bg-blue-500 bg-opacity-50 flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg></div>}
                                </button>
                            ))}
                        </div>
                        <div className="flex space-x-2 mt-2">
                            <input type="file" accept="image/*" ref={chatBackgroundFileInputRef} onChange={(e) => handleFileUpload(e, handleChatBackgroundChange)} className="hidden" />
                            <button onClick={() => chatBackgroundFileInputRef.current?.click()} className="flex-1 text-sm px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">
                                Upload Custom
                            </button>
                            <button onClick={() => handleChatBackgroundChange(DEFAULT_CHAT_BACKGROUND)} className="text-sm px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">
                                Reset
                            </button>
                        </div>
                    </div>

                    {/* Change Password Section */}
                    <form onSubmit={handlePasswordSave} className="space-y-4 p-4 border rounded-lg dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Change Password</h3>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Current Password</label>
                            <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required className="mt-1 w-full input-style" />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">New Password</label>
                            <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required className="mt-1 w-full input-style" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Confirm New Password</label>
                            <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="mt-1 w-full input-style" />
                        </div>

                        {passwordError && <p className="text-sm text-red-500">{passwordError}</p>}
                        {passwordSuccess && <p className="text-sm text-green-500">{passwordSuccess}</p>}
                        
                        <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 w-full">Update Password</button>
                    </form>

                    {/* Change Pattern Section */}
                    <div className="space-y-4 p-4 border rounded-lg dark:border-gray-700">
                         <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Change Pattern</h3>
                         <div className="flex flex-col items-center">
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 h-5 text-center">
                                {patternError || patternSuccess || getPatternPrompt()}
                            </p>
                            <PatternLock key={patternKey} onComplete={handlePatternComplete} hasError={!!patternError} />
                         </div>
                         <button onClick={resetPatternChange} className="text-sm text-blue-500 hover:underline w-full text-center mt-2">Reset</button>
                    </div>

                    {/* Logout Section */}
                    <div className="p-4 border rounded-lg dark:border-gray-700">
                        <button 
                            onClick={handleLogout}
                            className="w-full px-4 py-2 bg-red-500 text-white font-semibold rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-offset-gray-800"
                        >
                            Logout
                        </button>
                    </div>
                </div>

                <style>{`
                    .input-style {
                        display: block;
                        width: 100%;
                        padding: 0.5rem 0.75rem;
                        background-color: #fff;
                        border: 1px solid #d1d5db;
                        border-radius: 0.375rem;
                        box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
                    }
                    .dark .input-style {
                        background-color: #374151;
                        border-color: #4b5563;
                        color: #fff;
                    }
                    .input-style:focus {
                        outline: 2px solid transparent;
                        outline-offset: 2px;
                        border-color: #3b82f6;
                        box-shadow: 0 0 0 2px #3b82f6;
                    }
                `}</style>
            </div>
        </div>
    );
};

export default SettingsModal;