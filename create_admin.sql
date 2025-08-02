-- =====================================================
-- SCRIPT PARA CRIAR O PRIMEIRO ADMINISTRADOR
-- Execute este script no SQL Editor do Supabase
-- =====================================================

-- Substitua 'SEU_EMAIL_AQUI' pelo email do usuário que será promovido a admin
-- Exemplo: 'admin@exemplo.com'

-- 1. Primeiro, verifique se o usuário existe
SELECT id, email, created_at 
FROM auth.users 
WHERE email = 'SEU_EMAIL_AQUI';

-- 2. Se o usuário existir, promova-o a administrador
-- (Substitua o UUID pelo ID retornado na consulta acima)
INSERT INTO public.user_roles (user_id, role)
VALUES (
    'UUID_DO_USUARIO_AQUI', -- Substitua pelo UUID real do usuário
    'admin'
)
ON CONFLICT (user_id, role) DO NOTHING;

-- 3. Verifique se a promoção foi bem-sucedida
SELECT 
    u.email,
    u.created_at,
    ur.role,
    ur.created_at as role_created_at
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
WHERE u.email = 'SEU_EMAIL_AQUI';

-- =====================================================
-- ALTERNATIVA: PROMOVER USUÁRIO MAIS RECENTE
-- =====================================================

-- Se você quiser promover o usuário mais recente automaticamente:
WITH latest_user AS (
    SELECT id, email 
    FROM auth.users 
    ORDER BY created_at DESC 
    LIMIT 1
)
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'
FROM latest_user
ON CONFLICT (user_id, role) DO NOTHING;

-- =====================================================
-- VERIFICAR TODOS OS ADMINS
-- =====================================================

-- Lista todos os administradores do sistema
SELECT 
    u.email,
    u.created_at as user_created_at,
    ur.created_at as admin_created_at
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
WHERE ur.role = 'admin'
ORDER BY ur.created_at DESC;

-- =====================================================
-- SCRIPT CONCLUÍDO!
-- ===================================================== 