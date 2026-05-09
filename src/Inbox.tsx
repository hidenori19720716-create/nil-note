import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, getDoc, orderBy, addDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { Conversation, DMMessage, UserStats, Follow, Notification } from './types';
import { Send, ArrowLeft, Heart, User, MessageSquare, Bell } from 'lucide-react';
import { cn } from './utils';

// We will inject this later into App.tsx
