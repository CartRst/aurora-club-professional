import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { Shield, User, Users, Crown, Settings } from 'lucide-react';

interface UserWithRoles {
  user_id: string;
  email: string;
  name: string;
  roles: string[];
  created_at: string;
  last_sign_in: string | null;
}

const roleConfig = {
  admin: {
    label: 'Administrador',
    color: 'destructive',
    icon: Crown,
    description: 'Acesso total ao sistema'
  },
  moderator: {
    label: 'Moderador',
    color: 'secondary',
    icon: Shield,
    description: 'Pode gerenciar conteúdo e usuários'
  },
  user: {
    label: 'Usuário',
    color: 'default',
    icon: User,
    description: 'Acesso básico ao sistema'
  }
};

export default function AdminUserRoles() {
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>('user');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.rpc('get_users_with_roles');
      
      if (error) {
        console.error('Erro ao carregar usuários:', error);
        toast.error('Erro ao carregar usuários');
        return;
      }

      setUsers(data || []);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      toast.error('Erro ao carregar usuários');
    } finally {
      setLoading(false);
    }
  };

  const addRole = async (userId: string, role: string) => {
    try {
      const { error } = await supabase.rpc('add_user_role', {
        _user_id: userId,
        _role: role as 'admin' | 'moderator' | 'user'
      });

      if (error) {
        console.error('Erro ao adicionar role:', error);
        toast.error('Erro ao adicionar permissão');
        return;
      }

      toast.success('Permissão adicionada com sucesso');
      loadUsers();
    } catch (error) {
      console.error('Erro ao adicionar role:', error);
      toast.error('Erro ao adicionar permissão');
    }
  };

  const removeRole = async (userId: string, role: string) => {
    try {
      const { error } = await supabase.rpc('remove_user_role', {
        _user_id: userId,
        _role: role as 'admin' | 'moderator' | 'user'
      });

      if (error) {
        console.error('Erro ao remover role:', error);
        toast.error('Erro ao remover permissão');
        return;
      }

      toast.success('Permissão removida com sucesso');
      loadUsers();
    } catch (error) {
      console.error('Erro ao remover role:', error);
      toast.error('Erro ao remover permissão');
    }
  };

  const promoteToAdmin = async (userId: string) => {
    try {
      const { error } = await supabase.rpc('promote_to_admin', {
        _user_id: userId
      });

      if (error) {
        console.error('Erro ao promover usuário:', error);
        toast.error('Erro ao promover usuário');
        return;
      }

      toast.success('Usuário promovido a administrador');
      loadUsers();
    } catch (error) {
      console.error('Erro ao promover usuário:', error);
      toast.error('Erro ao promover usuário');
    }
  };

  const demoteAdmin = async (userId: string) => {
    try {
      const { error } = await supabase.rpc('demote_admin', {
        _user_id: userId
      });

      if (error) {
        console.error('Erro ao rebaixar usuário:', error);
        toast.error('Erro ao rebaixar usuário');
        return;
      }

      toast.success('Usuário rebaixado com sucesso');
      loadUsers();
    } catch (error) {
      console.error('Erro ao rebaixar usuário:', error);
      toast.error('Erro ao rebaixar usuário');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRoleIcon = (role: string) => {
    const config = roleConfig[role as keyof typeof roleConfig];
    return config ? React.createElement(config.icon, { size: 16 }) : null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Gerenciar Níveis de Acesso</h2>
          <p className="text-muted-foreground">
            Gerencie as permissões e níveis de acesso dos usuários do sistema
          </p>
        </div>
        <Button onClick={loadUsers} variant="outline">
          <Users className="mr-2 h-4 w-4" />
          Atualizar
        </Button>
      </div>

      <div className="grid gap-4">
        {users.map((user) => (
          <Card key={user.user_id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {user.name}
                    {user.roles.includes('admin') && (
                      <Crown className="h-4 w-4 text-yellow-500" />
                    )}
                  </CardTitle>
                  <CardDescription>{user.email}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  {user.roles.map((role) => (
                    <Badge key={role} variant={roleConfig[role as keyof typeof roleConfig]?.color as any}>
                      {getRoleIcon(role)}
                      {roleConfig[role as keyof typeof roleConfig]?.label}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
                <div>
                  <strong>Cadastrado:</strong> {formatDate(user.created_at)}
                </div>
                <div>
                  <strong>Último acesso:</strong> {user.last_sign_in ? formatDate(user.last_sign_in) : 'Nunca'}
                </div>
                <div>
                  <strong>Total de roles:</strong> {user.roles.length}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {/* Adicionar Role */}
                <div className="flex items-center gap-2">
                  <Select value={selectedRole} onValueChange={setSelectedRole}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">Usuário</SelectItem>
                      <SelectItem value="moderator">Moderador</SelectItem>
                      <SelectItem value="admin">Administrador</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    size="sm"
                    onClick={() => addRole(user.user_id, selectedRole)}
                    disabled={user.roles.includes(selectedRole)}
                  >
                    Adicionar
                  </Button>
                </div>

                {/* Ações rápidas */}
                {!user.roles.includes('admin') && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="outline">
                        <Crown className="mr-1 h-3 w-3" />
                        Promover Admin
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Promover a Administrador</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza que deseja promover {user.name} a administrador? 
                          Esta ação dará acesso total ao sistema.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => promoteToAdmin(user.user_id)}>
                          Confirmar
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}

                {user.roles.includes('admin') && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="destructive">
                        <Settings className="mr-1 h-3 w-3" />
                        Rebaixar
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Rebaixar Administrador</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza que deseja rebaixar {user.name}? 
                          Esta ação removerá os privilégios de administrador.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => demoteAdmin(user.user_id)}>
                          Confirmar
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}

                {/* Remover Roles */}
                {user.roles.map((role) => (
                  <AlertDialog key={role}>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="outline" className="text-destructive">
                        Remover {roleConfig[role as keyof typeof roleConfig]?.label}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remover Permissão</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza que deseja remover a permissão de {roleConfig[role as keyof typeof roleConfig]?.label} de {user.name}?
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => removeRole(user.user_id, role)}>
                          Confirmar
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {users.length === 0 && (
        <Card>
          <CardContent className="flex items-center justify-center h-32">
            <p className="text-muted-foreground">Nenhum usuário encontrado</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 