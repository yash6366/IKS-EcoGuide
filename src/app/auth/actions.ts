
'use server';

import { auth } from '@/lib/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { z } from 'zod';

const signUpSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email(),
  password: z.string().min(6),
});

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function signUp(values: z.infer<typeof signUpSchema>) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
    
    if (userCredential.user) {
      await updateProfile(userCredential.user, {
        displayName: values.name,
      });
    }
    
    return { user: userCredential.user };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function signIn(values: z.infer<typeof signInSchema>) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
    return { user: userCredential.user };
  } catch (error: any) {
    return { error: error.message };
  }
}
