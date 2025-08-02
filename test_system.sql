-- =====================================================
-- TESTE DO SISTEMA AURORA CLUB
-- Execute este script para verificar se tudo está funcionando
-- =====================================================

-- 1. VERIFICAR ESTRUTURA DO BANCO
-- =====================================================
SELECT '=== VERIFICAÇÃO DA ESTRUTURA ===' as info;

-- Verificar tabelas
SELECT 
    'Tabelas' as tipo,
    table_name as nome,
    'OK' as status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('profiles', 'benefits', 'redemptions', 'user_roles')
ORDER BY table_name;

-- Verificar enums
SELECT 
    'Enums' as tipo,
    t.typname as nome,
    'OK' as status
FROM pg_type t
JOIN pg_namespace n ON t.typnamespace = n.oid
WHERE n.nspname = 'public' 
AND t.typname IN ('user_plan', 'benefit_category', 'redemption_status', 'app_role')
ORDER BY t.typname;

-- Verificar funções
SELECT 
    'Funções' as tipo,
    routine_name as nome,
    'OK' as status
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name IN (
    'add_user_role', 'remove_user_role', 'get_users_with_roles', 
    'get_user_roles', 'has_any_role', 'promote_to_admin', 'demote_admin',
    'has_role', 'get_user_role', 'handle_new_user', 'auto_confirm_email'
)
ORDER BY routine_name;

-- 2. VERIFICAR DADOS
-- =====================================================
SELECT '=== VERIFICAÇÃO DOS DADOS ===' as info;

-- Contar benefícios
SELECT 
    'Benefícios' as tipo,
    COUNT(*) as quantidade,
    'OK' as status
FROM public.benefits;

-- Contar usuários
SELECT 
    'Usuários' as tipo,
    COUNT(*) as quantidade,
    'OK' as status
FROM auth.users;

-- Contar perfis
SELECT 
    'Perfis' as tipo,
    COUNT(*) as quantidade,
    'OK' as status
FROM public.profiles;

-- Contar roles
SELECT 
    'Roles' as tipo,
    COUNT(*) as quantidade,
    'OK' as status
FROM public.user_roles;

-- 3. VERIFICAR ADMINISTRADORES
-- =====================================================
SELECT '=== VERIFICAÇÃO DE ADMINISTRADORES ===' as info;

-- Listar todos os administradores
SELECT 
    u.email,
    p.name,
    ur.role,
    ur.created_at as role_created_at
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
JOIN public.profiles p ON u.id = p.user_id
WHERE ur.role = 'admin'
ORDER BY ur.created_at DESC;

-- 4. VERIFICAR POLÍTICAS DE SEGURANÇA
-- =====================================================
SELECT '=== VERIFICAÇÃO DE POLÍTICAS RLS ===' as info;

-- Verificar se RLS está habilitado
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('profiles', 'benefits', 'redemptions', 'user_roles');

-- Contar políticas por tabela
SELECT 
    schemaname,
    tablename,
    COUNT(*) as policy_count
FROM pg_policies 
WHERE schemaname = 'public' 
AND tablename IN ('profiles', 'benefits', 'redemptions', 'user_roles')
GROUP BY schemaname, tablename
ORDER BY tablename;

-- 5. VERIFICAR TRIGGERS
-- =====================================================
SELECT '=== VERIFICAÇÃO DE TRIGGERS ===' as info;

-- Listar triggers
SELECT 
    trigger_name,
    event_object_table as tabela,
    action_timing as timing,
    event_manipulation as evento
FROM information_schema.triggers 
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- 6. TESTE DE FUNCIONALIDADE
-- =====================================================
SELECT '=== TESTE DE FUNCIONALIDADE ===' as info;

-- Testar função has_role (deve retornar false para usuário não autenticado)
SELECT 
    'has_role' as funcao,
    'Teste sem autenticação' as descricao,
    CASE 
        WHEN public.has_role('00000000-0000-0000-0000-000000000000', 'admin') = false 
        THEN 'OK' 
        ELSE 'ERRO' 
    END as resultado;

-- Verificar se há pelo menos um admin
SELECT 
    'Admin check' as funcao,
    'Verificar se existe admin' as descricao,
    CASE 
        WHEN (SELECT COUNT(*) FROM public.user_roles WHERE role = 'admin') > 0 
        THEN 'OK' 
        ELSE 'ERRO - Nenhum admin encontrado' 
    END as resultado;

-- 7. RESUMO FINAL
-- =====================================================
SELECT '=== RESUMO FINAL ===' as info;

SELECT 
    'Sistema Aurora Club' as sistema,
    CASE 
        WHEN (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN ('profiles', 'benefits', 'redemptions', 'user_roles')) = 4
        AND (SELECT COUNT(*) FROM information_schema.routines WHERE routine_schema = 'public' AND routine_name IN ('add_user_role', 'remove_user_role', 'get_users_with_roles', 'get_user_roles', 'has_any_role', 'promote_to_admin', 'demote_admin')) >= 7
        AND (SELECT COUNT(*) FROM public.user_roles WHERE role = 'admin') > 0
        AND (SELECT COUNT(*) FROM public.benefits) > 0
        THEN '✅ SISTEMA FUNCIONANDO CORRETAMENTE'
        ELSE '❌ PROBLEMAS DETECTADOS'
    END as status;

-- 8. INSTRUÇÕES PARA TESTE MANUAL
-- =====================================================
SELECT '=== INSTRUÇÕES PARA TESTE ===' as info;

SELECT 
    '1. Acesse a aplicação em http://localhost:8081' as instrucao
UNION ALL
SELECT '2. Faça login com um usuário que tenha role de admin'
UNION ALL
SELECT '3. Vá para /admin e clique na aba "Permissões"'
UNION ALL
SELECT '4. Teste adicionar/remover roles de usuários'
UNION ALL
SELECT '5. Teste promover/rebaixar administradores'
UNION ALL
SELECT '6. Verifique se as mudanças são refletidas em tempo real';

-- =====================================================
-- TESTE CONCLUÍDO!
-- ===================================================== 