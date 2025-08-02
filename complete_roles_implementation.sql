-- =====================================================
-- IMPLEMENTAÇÃO COMPLETA DO SISTEMA DE ROLES
-- Execute este script no SQL Editor do Supabase
-- =====================================================

-- 1. FUNÇÕES DE GERENCIAMENTO DE ROLES
-- =====================================================

-- Função para adicionar role a um usuário
CREATE OR REPLACE FUNCTION public.add_user_role(
    _user_id UUID,
    _role app_role
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Verificar se o usuário atual é admin
    IF NOT public.has_role(auth.uid(), 'admin') THEN
        RAISE EXCEPTION 'Apenas administradores podem gerenciar roles';
    END IF;
    
    -- Verificar se o usuário existe
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = _user_id) THEN
        RAISE EXCEPTION 'Usuário não encontrado';
    END IF;
    
    -- Inserir role (ignora se já existir devido à constraint UNIQUE)
    INSERT INTO public.user_roles (user_id, role)
    VALUES (_user_id, _role)
    ON CONFLICT (user_id, role) DO NOTHING;
    
    RETURN TRUE;
END;
$$;

-- Função para remover role de um usuário
CREATE OR REPLACE FUNCTION public.remove_user_role(
    _user_id UUID,
    _role app_role
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Verificar se o usuário atual é admin
    IF NOT public.has_role(auth.uid(), 'admin') THEN
        RAISE EXCEPTION 'Apenas administradores podem gerenciar roles';
    END IF;
    
    -- Verificar se o usuário existe
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = _user_id) THEN
        RAISE EXCEPTION 'Usuário não encontrado';
    END IF;
    
    -- Não permitir remover o último role de usuário
    IF _role = 'user' AND (
        SELECT COUNT(*) FROM public.user_roles WHERE user_id = _user_id
    ) = 1 THEN
        RAISE EXCEPTION 'Não é possível remover o último role de usuário';
    END IF;
    
    -- Remover role
    DELETE FROM public.user_roles 
    WHERE user_id = _user_id AND role = _role;
    
    RETURN TRUE;
END;
$$;

-- Função para listar todos os usuários com seus roles
CREATE OR REPLACE FUNCTION public.get_users_with_roles()
RETURNS TABLE (
    user_id UUID,
    email TEXT,
    name TEXT,
    roles TEXT[],
    created_at TIMESTAMP WITH TIME ZONE,
    last_sign_in TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Verificar se o usuário atual é admin
    IF NOT public.has_role(auth.uid(), 'admin') THEN
        RAISE EXCEPTION 'Apenas administradores podem visualizar usuários';
    END IF;
    
    RETURN QUERY
    SELECT 
        u.id as user_id,
        u.email,
        COALESCE(p.name, u.email) as name,
        ARRAY_AGG(ur.role) as roles,
        u.created_at,
        u.last_sign_in_at
    FROM auth.users u
    LEFT JOIN public.profiles p ON u.id = p.user_id
    LEFT JOIN public.user_roles ur ON u.id = ur.user_id
    GROUP BY u.id, u.email, p.name, u.created_at, u.last_sign_in_at
    ORDER BY u.created_at DESC;
END;
$$;

-- Função para obter roles de um usuário específico
CREATE OR REPLACE FUNCTION public.get_user_roles(_user_id UUID)
RETURNS TABLE (
    role app_role,
    created_at TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Verificar se o usuário atual é admin ou o próprio usuário
    IF NOT (public.has_role(auth.uid(), 'admin') OR auth.uid() = _user_id) THEN
        RAISE EXCEPTION 'Acesso negado';
    END IF;
    
    RETURN QUERY
    SELECT ur.role, ur.created_at
    FROM public.user_roles ur
    WHERE ur.user_id = _user_id
    ORDER BY 
        CASE ur.role
            WHEN 'admin' THEN 1
            WHEN 'moderator' THEN 2
            WHEN 'user' THEN 3
        END;
END;
$$;

-- Função para verificar se usuário tem múltiplos roles
CREATE OR REPLACE FUNCTION public.has_any_role(_user_id UUID, _roles app_role[])
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = ANY(_roles)
  )
$$;

-- Função para promover usuário a admin
CREATE OR REPLACE FUNCTION public.promote_to_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Verificar se o usuário atual é admin
    IF NOT public.has_role(auth.uid(), 'admin') THEN
        RAISE EXCEPTION 'Apenas administradores podem promover usuários';
    END IF;
    
    -- Adicionar role de admin
    PERFORM public.add_user_role(_user_id, 'admin');
    
    RETURN TRUE;
END;
$$;

-- Função para rebaixar admin
CREATE OR REPLACE FUNCTION public.demote_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    -- Verificar se o usuário atual é admin
    IF NOT public.has_role(auth.uid(), 'admin') THEN
        RAISE EXCEPTION 'Apenas administradores podem rebaixar usuários';
    END IF;
    
    -- Não permitir rebaixar a si mesmo
    IF auth.uid() = _user_id THEN
        RAISE EXCEPTION 'Não é possível rebaixar a si mesmo';
    END IF;
    
    -- Remover role de admin
    PERFORM public.remove_user_role(_user_id, 'admin');
    
    RETURN TRUE;
END;
$$;

-- 2. CONCEDER PERMISSÕES PARA AS FUNÇÕES
-- =====================================================
GRANT EXECUTE ON FUNCTION public.add_user_role(UUID, app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.remove_user_role(UUID, app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_users_with_roles() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_roles(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_any_role(UUID, app_role[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.promote_to_admin(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.demote_admin(UUID) TO authenticated;

-- 3. CONFIRMAR EMAILS EXISTENTES (DESENVOLVIMENTO)
-- =====================================================
UPDATE auth.users 
SET email_confirmed_at = NOW(), 
    updated_at = NOW() 
WHERE email_confirmed_at IS NULL;

-- 4. CRIAR PRIMEIRO ADMINISTRADOR
-- =====================================================
INSERT INTO public.user_roles (user_id, role)
SELECT u.id, 'admin'
FROM auth.users u
WHERE NOT EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.role = 'admin'
)
AND u.id = (
    SELECT id FROM auth.users 
    ORDER BY created_at DESC 
    LIMIT 1
)
ON CONFLICT (user_id, role) DO NOTHING;

-- 5. VERIFICAÇÃO FINAL
-- =====================================================
SELECT 'Funções criadas:' as status, COUNT(*) as count 
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name IN ('add_user_role', 'remove_user_role', 'get_users_with_roles', 'get_user_roles', 'has_any_role', 'promote_to_admin', 'demote_admin')

UNION ALL

SELECT 'Administradores:', COUNT(*) 
FROM public.user_roles 
WHERE role = 'admin';

-- =====================================================
-- IMPLEMENTAÇÃO CONCLUÍDA!
-- ===================================================== 