// DS: carregamento.html "Tela de desbloqueio" (L53) · .unlock, __card, __title, __text, __form, com .brand-logo (L76);
// mensagens.html .section-message--error; botoes.html .btn
import { useEffect, useState } from "react";
import { vaultBlockedDescription, type Platform } from "../../lib/lock";
import { api, isAppError } from "../../lib/tauri";
import { Button } from "../../ui/Button";
import { SectionMessage } from "../../ui/SectionMessage";

/** Cofre do sistema indisponível com banco local já existente: explica o problema sem tocar nos dados. */
export function VaultUnavailableScreen() {
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [busy, setBusy] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);

  useEffect(() => {
    api.platform().then(setPlatform).catch(() => undefined);
  }, []);

  const retry = async () => {
    setBusy(true);
    setRetryError(null);
    try {
      await api.retryVault();
      // O evento `lock-changed` troca esta tela pelo app ou pela tela de desbloqueio.
    } catch (err) {
      setRetryError(isAppError(err) ? err.message : "O cofre continua indisponível. Tente de novo depois de iniciá-lo.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="unlock">
      <div className="unlock__card">
        <img className="brand-logo" src="/epistulamail-logo.png" alt="" />
        <h1 className="unlock__title">Não foi possível abrir o cofre do sistema</h1>
        <SectionMessage appearance="error" title="Nenhuma mensagem foi apagada">
          {vaultBlockedDescription(platform)}
        </SectionMessage>
        {retryError && (
          <p className="unlock__text" role="status" aria-live="polite">
            {retryError}
          </p>
        )}
        <div className="unlock__form">
          <Button appearance="primary" block loading={busy} onClick={() => void retry()}>
            Tentar de novo
          </Button>
          <Button appearance="subtle" block onClick={() => void api.quitApp().catch(() => undefined)}>
            Fechar
          </Button>
        </div>
      </div>
    </div>
  );
}
