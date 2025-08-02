import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export type AppRole = 'admin' | 'moderator' | 'user';

interface UsePermissionsReturn {
  hasRole: (role: AppRole) => boolean;
  hasAnyRole: (roles: AppRole[]) => boolean;
  userRoles: AppRole[];
  loading: boolean;
  isAdmin: boolean;
  isModerator: boolean;
  isUser: boolean;
}

export function usePermissions(): UsePermissionsReturn {
  const { user } = useAuth();
  const [userRoles, setUserRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setUserRoles([]);
      setLoading(false);
      return;
    }

    loadUserRoles();
  }, [user]);

  const loadUserRoles = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.rpc('get_user_roles', {
        _user_id: user!.id
      });

      if (error) {
        console.error('Erro ao carregar roles:', error);
        setUserRoles(['user']); // Fallback para role padrão
      } else {
        const roles = data?.map((item: any) => item.role) || ['user'];
        setUserRoles(roles);
      }
    } catch (error) {
      console.error('Erro ao carregar roles:', error);
      setUserRoles(['user']); // Fallback para role padrão
    } finally {
      setLoading(false);
    }
  };

  const hasRole = (role: AppRole): boolean => {
    return userRoles.includes(role);
  };

  const hasAnyRole = (roles: AppRole[]): boolean => {
    return roles.some(role => userRoles.includes(role));
  };

  return {
    hasRole,
    hasAnyRole,
    userRoles,
    loading,
    isAdmin: hasRole('admin'),
    isModerator: hasRole('moderator'),
    isUser: hasRole('user')
  };
}

// Hook específico para verificar se usuário pode gerenciar outros usuários
export function useUserManagement() {
  const { hasRole, hasAnyRole } = usePermissions();
  
  return {
    canManageUsers: hasAnyRole(['admin', 'moderator']),
    canManageRoles: hasRole('admin'),
    canViewAllUsers: hasAnyRole(['admin', 'moderator']),
    canDeleteUsers: hasRole('admin'),
    canPromoteUsers: hasRole('admin')
  };
}

// Hook específico para verificar permissões de conteúdo
export function useContentManagement() {
  const { hasRole, hasAnyRole } = usePermissions();
  
  return {
    canCreateContent: hasAnyRole(['admin', 'moderator']),
    canEditContent: hasAnyRole(['admin', 'moderator']),
    canDeleteContent: hasRole('admin'),
    canPublishContent: hasAnyRole(['admin', 'moderator']),
    canModerateContent: hasAnyRole(['admin', 'moderator'])
  };
}

// Hook específico para verificar permissões de benefícios
export function useBenefitsManagement() {
  const { hasRole, hasAnyRole } = usePermissions();
  
  return {
    canCreateBenefits: hasRole('admin'),
    canEditBenefits: hasRole('admin'),
    canDeleteBenefits: hasRole('admin'),
    canViewAllBenefits: hasAnyRole(['admin', 'moderator']),
    canManageRedemptions: hasAnyRole(['admin', 'moderator'])
  };
} 