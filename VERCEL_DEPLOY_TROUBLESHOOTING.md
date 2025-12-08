# Guia de Troubleshooting - Deploy Vercel

## Problema: Alterações no GitHub não refletem na Vercel

### ✅ Checklist de Verificação

#### 1. **Verificar Branch Conectado na Vercel**
- Acesse o dashboard da Vercel: https://vercel.com/dashboard
- Vá em **Settings** > **Git**
- Confirme que a branch conectada é `main` (ou `master`)
- Se estiver conectado a outra branch, altere para `main`

#### 2. **Verificar Status dos Deploys**
- Na aba **Deployments** do seu projeto na Vercel
- Verifique se há deploys **falhando** (ícone vermelho)
- Clique no deploy falhado para ver os logs de erro
- Os logs geralmente mostram:
  - Erros de build
  - Problemas com dependências
  - Erros de TypeScript/ESLint

#### 3. **Verificar Configuração do Projeto**
O arquivo `vercel.json` já está configurado corretamente com:
- `buildCommand`: `npm run build`
- `outputDirectory`: `dist`
- `framework`: `vite`

#### 4. **Forçar Novo Deploy**
Se os deploys não estão sendo acionados automaticamente:

**Opção A - Via Dashboard:**
1. Vá em **Deployments**
2. Clique nos três pontos (`...`) do último deploy
3. Selecione **Redeploy**

**Opção B - Via CLI:**
```bash
# Instalar Vercel CLI (se não tiver)
npm i -g vercel

# Fazer deploy manual
vercel --prod
```

#### 5. **Verificar Webhooks do GitHub**
- No GitHub, vá em **Settings** > **Webhooks** do seu repositório
- Verifique se há um webhook da Vercel configurado
- Se não houver, a Vercel pode não estar sendo notificada dos pushes

#### 6. **Limpar Cache da Vercel**
Se as alterações ainda não aparecem:

1. No dashboard da Vercel, vá em **Settings** > **General**
2. Role até a seção **Build & Development Settings**
3. Clique em **Clear Build Cache**
4. Faça um novo deploy

#### 7. **Verificar Variáveis de Ambiente**
- Em **Settings** > **Environment Variables**
- Confirme que todas as variáveis necessárias estão configuradas
- Verifique se estão disponíveis para o ambiente de produção

#### 8. **Verificar Build Local**
Certifique-se de que o build funciona localmente:

```bash
# Limpar builds anteriores
rm -rf dist

# Instalar dependências
npm install

# Fazer build
npm run build

# Verificar se a pasta dist foi criada
ls -la dist
```

### 🔧 Soluções Comuns

#### Problema: Deploy não é acionado automaticamente
**Solução**: Reconecte o repositório na Vercel
1. Vá em **Settings** > **Git**
2. Clique em **Disconnect**
3. Reconnecte o repositório

#### Problema: Build falha na Vercel mas funciona localmente
**Possíveis causas:**
- Diferenças na versão do Node.js
- Variáveis de ambiente ausentes
- Problemas com dependências (lockfile desatualizado)

**Solução**:
1. Verifique a versão do Node.js em `package.json` ou `.nvmrc`
2. Configure a versão do Node na Vercel: **Settings** > **General** > **Node.js Version**
3. Atualize o lockfile: `npm install` e faça commit do `package-lock.json`

#### Problema: Alterações aparecem após muito tempo
**Solução**: Pode ser cache do navegador ou CDN
1. Faça um hard refresh: `Ctrl + F5` (Windows) ou `Cmd + Shift + R` (Mac)
2. Ou abra em modo anônimo/privado
3. A Vercel usa CDN que pode demorar alguns minutos para atualizar

### 📝 Próximos Passos

1. **Commit e push das alterações no vercel.json:**
   ```bash
   git add vercel.json
   git commit -m "fix: atualizar configuração do vercel.json para deploy correto"
   git push origin main
   ```

2. **Monitorar o deploy:**
   - Após o push, vá na Vercel e acompanhe o novo deploy em tempo real
   - Verifique os logs se houver algum erro

3. **Testar o build localmente:**
   ```bash
   npm run build
   npm run preview
   ```

### 🆘 Se Nada Funcionar

1. Verifique os logs completos do deploy na Vercel
2. Compare a versão do Node.js local vs Vercel
3. Verifique se há diferenças no `package-lock.json`
4. Entre em contato com o suporte da Vercel com os logs de erro
