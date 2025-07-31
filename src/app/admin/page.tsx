
'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { ShieldCheck, User, BarChart2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminPage() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.push('/');
    }
  }, [loading, isAdmin, router]);

  if (loading) {
    return <div className="container mx-auto p-4 text-center">Loading admin dashboard...</div>;
  }
  
  if (!isAdmin) {
      return null;
  }

  return (
    <div className="container mx-auto space-y-8 p-4 md:p-6">
      <header className="flex items-center gap-3">
        <ShieldCheck className="h-10 w-10 text-primary" />
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Admin Dashboard</h1>
          <p className="text-lg text-muted-foreground">Welcome, {user?.displayName || 'Admin'}.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <User className="text-primary" />
              <span>User Management</span>
            </CardTitle>
            <CardDescription>View and manage application users.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">This section is under development.</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <BarChart2 className="text-primary" />
              <span>Analytics</span>
            </CardTitle>
            <CardDescription>Review application usage and statistics.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">This section is under development.</p>
          </CardContent>
        </Card>
         <Card className="shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <ShieldCheck className="text-primary" />
              <span>Content Management</span>
            </CardTitle>
            <CardDescription>Manage learning modules, quizzes, and tips.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">This section is under development.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
