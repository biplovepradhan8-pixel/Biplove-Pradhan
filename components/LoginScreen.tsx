import React, { useState, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import PatternLock from './PatternLock';
import { DEFAULTS } from '../context/ChatContext';

const PREDEFINED_LOGIN_BACKGROUNDS = [
    'https://picsum.photos/seed/loginbg1/1200/800',
    'https://picsum.photos/seed/loginbg2/1200/800',
    'https://picsum.photos/seed/loginbg3/1200/800',
    'https://picsum.photos/seed/loginbg4/1200/800',
];

const LoginScreen: React.FC = () => {
    const { state, dispatch } = useChat();
    
    // Login state
    const [mode, setMode] = useState<'password' | 'pattern'>('password');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [patternKey, setPatternKey] = useState(Date.now());

    // Password Reset State
    const [resetStep, setResetStep] = useState<'idle' | 'enterIdentifier' | 'enterOtp' | 'setNewPassword'>('idle');
    const [identifier, setIdentifier] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [resetError, setResetError] = useState('');
    const [resetSuccess, setResetSuccess] = useState('');
    
    // Background Selector State
    const [isBgSelectorOpen, setBgSelectorOpen] = useState(false);
    const bgFileInputRef = useRef<HTMLInputElement>(null);

    const SIMULATED_OTP = '123456';

    const handlePasswordLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === state.password) {
            setError('');
            dispatch({ type: 'LOGIN_SUCCESS' });
        } else {
            setError('Incorrect password. Please try again.');
            setPassword('');
        }
    };

    const handlePatternComplete = (pattern: number[]) => {
        if (pattern.join('') === state.pattern) {
            setError('');
            dispatch({ type: 'LOGIN_SUCCESS' });
        } else {
            setError('Incorrect pattern. Please try again.');
            setTimeout(() => {
                setPatternKey(Date.now());
                setError('');
            }, 800);
        }
    };

    const switchMode = (newMode: 'password' | 'pattern') => {
        setMode(newMode);
        setError('');
        setPassword('');
        setPatternKey(Date.now());
    };

    const backToLogin = () => {
        setResetStep('idle');
        setResetError('');
        setResetSuccess('');
        setError('');
    };

    const handleSendOtp = (e: React.FormEvent) => {
        e.preventDefault();
        const normalizedIdentifier = identifier.replace(/[^a-zA-Z0-9@.]/g, '');
        const normalizedPhone = state.userProfile.phone.replace(/[^0-9]/g, '');

        if (normalizedIdentifier === state.userProfile.email || normalizedIdentifier === normalizedPhone) {
            setResetError('');
            setResetStep('enterOtp');
        } else {
            setResetError('User not found. Please check your email or phone number.');
        }
    };

    const handleVerifyOtp = (e: React.FormEvent) => {
        e.preventDefault();
        if (otp === SIMULATED_OTP) {
            setResetError('');
            setResetStep('setNewPassword');
        } else {
            setResetError('Invalid OTP. Please try again.');
            setOtp('');
        }
    };

    const handleResetPassword = (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword.length < 6) {
            return setResetError('Password must be at least 6 characters.');
        }
        if (newPassword !== confirmNewPassword) {
            return setResetError('Passwords do not match.');
        }

        dispatch({ type: 'SET_PASSWORD', payload: newPassword });
        setResetError('');
        setResetSuccess('Password has been reset successfully!');
        
        setTimeout(() => {
            setResetSuccess('');
            setIdentifier('');
            setOtp('');
            setNewPassword('');
            setConfirmNewPassword('');
            backToLogin();
        }, 2000);
    };
    
    const handleBgChange = (url: string) => {
        dispatch({ type: 'SET_LOGIN_BACKGROUND', payload: url });
    };

    const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target && typeof event.target.result === 'string') {
                    handleBgChange(event.target.result);
                }
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const renderLoginView = () => (
        <>
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center gap-3">
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    </div>
                    <div className="text-left">
                        <h1 className="text-3xl font-bold text-gray-800 dark:text-white tracking-tight">Let's Chat</h1>
                        <p className="text-sm font-medium text-blue-500 dark:text-blue-400">for Fun!</p>
                    </div>
                </div>
            </div>
            <div className="flex justify-center border-b border-gray-200/50 dark:border-gray-700/50 mb-6">
                <button onClick={() => switchMode('password')} className={`px-4 py-2 text-sm font-medium transition-colors duration-200 ${mode === 'password' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>Password</button>
                <button onClick={() => switchMode('pattern')} className={`px-4 py-2 text-sm font-medium transition-colors duration-200 ${mode === 'pattern' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>Pattern</button>
            </div>

            {mode === 'password' ? (
                <form onSubmit={handlePasswordLogin} className="space-y-4">
                    <div>
                        <label htmlFor="password-input" className="sr-only">Password</label>
                        <input id="password-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="w-full px-4 py-2 bg-gray-100/70 dark:bg-gray-700/70 border border-gray-300/50 dark:border-gray-600/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        <div className="text-right mt-2"><button type="button" onClick={() => setResetStep('enterIdentifier')} className="text-xs text-blue-500 hover:underline">Forgot Password?</button></div>
                    </div>
                    <button type="submit" className="w-full bg-blue-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors duration-300">Log In</button>
                </form>
            ) : (
                <div className="flex flex-col items-center"><p className="text-sm text-gray-500 dark:text-gray-400 mb-4 h-5">Draw your unlock pattern</p><PatternLock key={patternKey} onComplete={handlePatternComplete} hasError={!!error} /></div>
            )}
            {error && <p className="mt-4 text-center text-sm text-red-500 h-5">{error}</p>}
        </>
    );

    const renderResetView = () => {
        switch (resetStep) {
            case 'enterIdentifier':
                return (
                    <>
                        <h2 className="text-xl font-bold text-center mb-4">Reset Password</h2>
                        <p className="text-sm text-center text-gray-500 dark:text-gray-400 mb-6">Enter your email or phone number to receive an OTP.</p>
                        <form onSubmit={handleSendOtp} className="space-y-4">
                            <input type="text" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="Email or Phone Number" required className="w-full px-4 py-2 bg-gray-100/70 dark:bg-gray-700/70 border border-gray-300/50 dark:border-gray-600/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <button type="submit" className="w-full bg-blue-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-600">Send OTP</button>
                        </form>
                    </>
                );
            case 'enterOtp':
                return (
                    <>
                        <h2 className="text-xl font-bold text-center mb-4">Enter OTP</h2>
                        <p className="text-sm text-center text-gray-500 dark:text-gray-400 mb-6">An OTP has been sent. (Hint: it's {SIMULATED_OTP})</p>
                        <form onSubmit={handleVerifyOtp} className="space-y-4">
                            <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="6-Digit OTP" required className="w-full px-4 py-2 bg-gray-100/70 dark:bg-gray-700/70 border border-gray-300/50 dark:border-gray-600/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <button type="submit" className="w-full bg-blue-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-600">Verify OTP</button>
                        </form>
                    </>
                );
            case 'setNewPassword':
                return (
                    <>
                        <h2 className="text-xl font-bold text-center mb-6">Set New Password</h2>
                        <form onSubmit={handleResetPassword} className="space-y-4">
                            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New Password" required className="w-full px-4 py-2 bg-gray-100/70 dark:bg-gray-700/70 border border-gray-300/50 dark:border-gray-600/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <input type="password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} placeholder="Confirm New Password" required className="w-full px-4 py-2 bg-gray-100/70 dark:bg-gray-700/70 border border-gray-300/50 dark:border-gray-600/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <button type="submit" className="w-full bg-blue-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-600">Reset Password</button>
                        </form>
                    </>
                );
            default: return null;
        }
    };
    
    return (
        <div className="relative h-full w-full flex items-center justify-center p-4">
            <div className="w-full max-w-sm mx-auto bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-xl shadow-lg p-6 md:p-8">
                {resetStep === 'idle' ? renderLoginView() : renderResetView()}
                
                {(resetError || resetSuccess) && <p className={`mt-4 text-center text-sm h-5 ${resetError ? 'text-red-500' : 'text-green-500'}`}>{resetError || resetSuccess}</p>}
                
                {resetStep !== 'idle' && !resetSuccess && (
                    <div className="text-center mt-4">
                        <button type="button" onClick={backToLogin} className="text-xs text-blue-500 hover:underline">Back to Login</button>
                    </div>
                )}
            </div>
            
             {/* Background Selector Button */}
            <button
                onClick={() => setBgSelectorOpen(true)}
                className="absolute bottom-4 right-4 bg-gray-800/50 text-white p-2 rounded-full hover:bg-gray-800/80 transition-colors focus:outline-none focus:ring-2 focus:ring-white/50"
                aria-label="Change background"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                </svg>
            </button>

            {/* Background Selector Panel */}
            {isBgSelectorOpen && (
                <div className="absolute inset-0 bg-black/50 z-20 flex items-center justify-center" onClick={() => setBgSelectorOpen(false)}>
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4 w-full max-w-xs m-4" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">Login Background</h3>
                        <div className="grid grid-cols-2 gap-2 mb-3">
                            {PREDEFINED_LOGIN_BACKGROUNDS.map(url => (
                                <button key={url} onClick={() => handleBgChange(url)} className={`relative rounded-md overflow-hidden aspect-video focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${state.loginBackgroundUrl === url ? 'ring-2 ring-blue-500' : ''}`}>
                                    <img src={url} alt="Background option" className="w-full h-full object-cover" />
                                    {state.loginBackgroundUrl === url && <div className="absolute inset-0 bg-blue-500 bg-opacity-50 flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg></div>}
                                </button>
                            ))}
                        </div>
                        <div className="flex space-x-2">
                            <input type="file" accept="image/*" ref={bgFileInputRef} onChange={handleBgUpload} className="hidden" />
                            <button onClick={() => bgFileInputRef.current?.click()} className="flex-1 text-sm px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">
                                Upload
                            </button>
                            <button onClick={() => handleBgChange(DEFAULTS.DEFAULT_LOGIN_BACKGROUND)} className="text-sm px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">
                                Reset
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LoginScreen;
