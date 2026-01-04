
import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import { Contact } from '../types';

interface AddContactModalProps {
    onClose: () => void;
}

const AddContactModal: React.FC<AddContactModalProps> = ({ onClose }) => {
    const { dispatch } = useChat();
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');

    const handleAddContact = () => {
        if (name.trim() && phone.trim()) {
            const newContact: Contact = {
                id: `contact-${Date.now()}`,
                name,
                phone,
                avatar: `https://picsum.photos/seed/${Date.now()}/200`,
                status: 'Available',
            };
            dispatch({ type: 'ADD_CONTACT', payload: newContact });
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md m-4">
                <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Add New Contact</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            placeholder="John Doe"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone Number</label>
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            placeholder="+1 555-0105"
                        />
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                    <button onClick={handleAddContact} className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">Add Contact</button>
                </div>
            </div>
        </div>
    );
};

export default AddContactModal;
