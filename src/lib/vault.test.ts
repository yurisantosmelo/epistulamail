import { describe, expect, it } from "vitest";
import { vaultBannerMessage, vaultBlockedDescription } from "./lock";

describe("cofre indisponível na abertura", () => {
  it("menciona GNOME Keyring e KWallet no Linux", () => {
    expect(vaultBannerMessage("linux")).toContain("GNOME Keyring");
    expect(vaultBannerMessage("linux")).toContain("KWallet");
    expect(vaultBlockedDescription("linux")).toContain("Secret Service");
    expect(vaultBlockedDescription("linux")).toContain("GNOME Keyring");
  });

  it("usa texto genérico fora do Linux ou enquanto detecta o sistema", () => {
    for (const os of ["windows", "macos", null] as const) {
      expect(vaultBannerMessage(os)).toContain("cofre de credenciais do sistema");
      expect(vaultBannerMessage(os)).not.toContain("GNOME Keyring");
      expect(vaultBlockedDescription(os)).toContain("cofre de credenciais do sistema");
      expect(vaultBlockedDescription(os)).not.toContain("Secret Service");
    }
  });
});
