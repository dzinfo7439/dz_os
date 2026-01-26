
import { useRegisterSW } from 'virtual:pwa-register/react'
import { toast } from "sonner"
import { Button } from './button'
import { useEffect } from 'react'

export function UpdatePrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('Service Worker registrado:', r)
    },
    onRegisterError(error) {
      console.error('Erro no registro do Service Worker:', error)
    },
  })

  const close = () => {
    setOfflineReady(false)
    setNeedRefresh(false)
  }

  useEffect(() => {
    if (needRefresh) {
        toast.info('Nova versão disponível!', {
            description: 'Uma nova versão do sistema foi carregada. Atualize para receber as últimas melhorias e correções.',
            duration: Infinity, // Manter o toast visível até o usuário interagir
            action: {
                label: "Atualizar Agora",
                onClick: () => updateServiceWorker(true)
            }
        });
    }
  }, [needRefresh, updateServiceWorker]);

  // Opcional: Notificar quando o app estiver pronto para funcionar offline
  useEffect(() => {
    if (offlineReady) {
      toast.success('App pronto para uso offline', {
        description: 'O sistema agora pode ser usado mesmo sem conexão com a internet.',
        duration: 5000,
      });
    }
  }, [offlineReady]);


  return null // O componente não renderiza nada diretamente, apenas gerencia os toasts
}
