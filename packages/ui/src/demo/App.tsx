import React, { useState } from "react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Card } from "../components/Card";
import { Modal } from "../components/Modal";
import { Spinner } from "../components/Spinner";
import { ToastProvider, useToast } from "../components/Toast";

/* ─── Section wrapper ─── */
const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div className="mb-wallet-lg">
    <h2 className="text-wallet-lg font-semibold text-wallet-text mb-wallet-sm">
      {title}
    </h2>
    {children}
  </div>
);

/* ─── Icon helpers (inline SVGs for demo, no dep needed) ─── */
const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8" />
    <path d="M21 21l-4.35-4.35" />
  </svg>
);

const EyeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

/* ─── Toast demo (needs context) ─── */
const ToastDemo: React.FC = () => {
  const { toast } = useToast();
  return (
    <div className="flex flex-wrap gap-wallet-sm">
      <Button size="sm" variant="primary" onClick={() => toast("Transaction confirmed!", { type: "success" })}>
        Success
      </Button>
      <Button size="sm" variant="danger" onClick={() => toast("Insufficient funds", { type: "error" })}>
        Error
      </Button>
      <Button size="sm" variant="secondary" onClick={() => toast("Gas prices are high", { type: "warning" })}>
        Warning
      </Button>
      <Button size="sm" variant="ghost" onClick={() => toast("Network switched to Goerli", { type: "info" })}>
        Info
      </Button>
    </div>
  );
};

/* ─── Main App ─── */
export const App: React.FC = () => {
  const [dark, setDark] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLoadingClick = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <ToastProvider>
      <div className={dark ? "dark" : ""}>
        <div className="w-popup h-popup mx-auto bg-wallet-bg text-wallet-text overflow-y-auto font-wallet border border-wallet-border">
          {/* Header */}
          <div className="sticky top-0 z-10 bg-wallet-bg border-b border-wallet-border px-wallet-md py-wallet-sm flex items-center justify-between">
            <h1 className="text-wallet-xl font-bold">Web3 Wallet UI</h1>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setDark((d) => !d)}
            >
              {dark ? "Light" : "Dark"}
            </Button>
          </div>

          <div className="p-wallet-md">
            {/* ── Buttons ── */}
            <Section title="Buttons">
              <div className="flex flex-wrap gap-wallet-sm mb-wallet-sm">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="danger">Danger</Button>
                <Button variant="ghost">Ghost</Button>
              </div>
              <div className="flex flex-wrap items-center gap-wallet-sm mb-wallet-sm">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
              </div>
              <div className="flex flex-wrap gap-wallet-sm">
                <Button loading={loading} onClick={handleLoadingClick}>
                  {loading ? "Sending..." : "Send TX"}
                </Button>
                <Button disabled>Disabled</Button>
                <Button variant="primary" fullWidth>
                  Full Width
                </Button>
              </div>
            </Section>

            {/* ── Inputs ── */}
            <Section title="Inputs">
              <div className="flex flex-col gap-wallet-sm">
                <Input label="Recipient Address" placeholder="0x..." />
                <Input
                  label="Amount"
                  placeholder="0.00"
                  helperText="Enter the amount in ETH"
                  leftIcon={<span className="text-wallet-xs font-wallet-mono">ETH</span>}
                />
                <Input
                  label="Search Token"
                  placeholder="Search..."
                  leftIcon={<SearchIcon />}
                  rightIcon={<EyeIcon />}
                />
                <Input
                  label="Private Key"
                  type="password"
                  placeholder="Enter key"
                  error="Invalid private key format"
                />
                <Input label="Disabled" placeholder="Disabled" disabled />
              </div>
            </Section>

            {/* ── Cards ── */}
            <Section title="Cards">
              <div className="flex flex-col gap-wallet-sm">
                <Card
                  header={
                    <span className="text-wallet-sm font-medium text-wallet-text">
                      Account Balance
                    </span>
                  }
                  footer={
                    <span className="text-wallet-xs text-wallet-text-tertiary">
                      Last updated 2 min ago
                    </span>
                  }
                >
                  <p className="text-wallet-2xl font-bold text-wallet-text">
                    3.4521 ETH
                  </p>
                  <p className="text-wallet-sm text-wallet-text-secondary">
                    $8,921.15 USD
                  </p>
                </Card>

                <Card variant="elevated" hoverable>
                  <p className="text-wallet-sm text-wallet-text-secondary">
                    Elevated + Hoverable card. Hover me!
                  </p>
                </Card>
              </div>
            </Section>

            {/* ── Spinners ── */}
            <Section title="Spinners">
              <div className="flex items-center gap-wallet-md">
                <Spinner size="sm" />
                <Spinner size="md" />
                <Spinner size="lg" />
                <Spinner size="md" color="text-wallet-danger" />
                <Spinner size="md" color="text-wallet-success" />
              </div>
            </Section>

            {/* ── Modal ── */}
            <Section title="Modal">
              <Button onClick={() => setModalOpen(true)}>Open Modal</Button>
              <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Confirm Transaction"
              >
                <div className="flex flex-col gap-wallet-sm">
                  <p className="text-wallet-sm text-wallet-text-secondary">
                    You are about to send <strong>0.5 ETH</strong> to{" "}
                    <code className="font-wallet-mono text-wallet-xs bg-wallet-surface px-1 py-0.5 rounded-wallet-sm">
                      0x1234...abcd
                    </code>
                  </p>
                  <div className="flex gap-wallet-sm justify-end">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setModalOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button size="sm" onClick={() => setModalOpen(false)}>
                      Confirm
                    </Button>
                  </div>
                </div>
              </Modal>
            </Section>

            {/* ── Toasts ── */}
            <Section title="Toasts">
              <ToastDemo />
            </Section>
          </div>
        </div>
      </div>
    </ToastProvider>
  );
};
