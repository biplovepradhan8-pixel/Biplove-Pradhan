
import React, { useState, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import { Group } from '../types';

interface CreateGroupModalProps {
    onClose: () => void;
}

const CreateGroupModal: React.FC<CreateGroupModalProps> = ({ onClose }) => {
    const { state, dispatch } = useChat();
    const [groupName, setGroupName] = useState('');
    const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
    const [avatar, setAvatar] = useState<string>(`https://picsum.photos/seed/${Date.now()}/200`);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleMemberToggle = (contactId: string) => {
        setSelectedMembers(prev => 
            prev.includes(contactId) 
                ? prev.filter(id => id !== contactId) 
                : [...prev, contactId]
        );
    };

    const handleCreateGroup = () => {
        if (groupName.trim() && selectedMembers.length > 0) {
            const newGroup: Group = {
                id: `group-${Date.now()}`,
                name: groupName,
                avatar,
                members: selectedMembers,
            };
            dispatch({ type: 'ADD_GROUP', payload: newGroup });
            onClose();
        }
    };
    
    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target && typeof event.target.result === 'string') {
                    setAvatar(event.target.result);
                }
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md m-4 flex flex-col">
                <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Create New Group</h2>
                
                <div className="flex flex-col items-center mb-4">
                    <img src={avatar} alt="Group Avatar" className="w-24 h-24 rounded-full object-cover mb-2" />
                    <input type="file" accept="image/png, image/jpeg, image/gif, image/webp, image/*" ref={fileInputRef} onChange={handleAvatarChange} className="hidden" />
                    <button onClick={() => fileInputRef.current?.click()} className="text-sm text-blue-500 hover:underline">Set Group Photo</button>
                </div>
                
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Group Name</label>
                    <input
                        type="text"
                        value={groupName}
                        onChange={(e) => setGroupName(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="e.g. Project Team"
                    />
                </div>

                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Select Members</h3>
                <div className="space-y-2 overflow-y-auto max-h-48 border-t border-b border-gray-200 dark:border-gray-700 py-2">
                    {state.contacts.map(contact => (
                        <div key={contact.id} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                            <div className="flex items-center">
                                <img src={contact.avatar} alt={contact.name} className="w-8 h-8 rounded-full object-cover" />
                                <span className="ml-3 text-gray-800 dark:text-gray-200">{contact.name}</span>
                            </div>
                            <input 
                                type="checkbox"
                                checked={selectedMembers.includes(contact.id)}
                                onChange={() => handleMemberToggle(contact.id)}
                                className="h-5 w-5 rounded text-blue-500 focus:ring-blue-500 border-gray-300"
                            />
                        </div>
                    ))}
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                    <button onClick={handleCreateGroup} disabled={!groupName.trim() || selectedMembers.length === 0} className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed">Create Group</button>
                </div>
            </div>
        </div>
    );
};

export default CreateGroupModal;