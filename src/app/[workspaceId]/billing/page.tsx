'use client';

import React from 'react';
import { use } from 'react';
import { TopBar } from '@/components/layout/TopBar';
import { SettingsNav } from '@/components/layout/SettingsNav';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { Check, CreditCard, Sparkles, Zap, Building } from 'lucide-react';

export default function BillingPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = use(params);
  const { currentWorkspace } = useWorkspace();
  const currentPlan = currentWorkspace?.planTier || 'Starter';

  const plans = [
    {
      name: 'Starter',
      price: '$0',
      period: 'forever',
      description: 'For individuals getting organized.',
      icon: Zap,
      features: ['Up to 5 members', '3 projects', 'Board & List views', 'Basic task management'],
    },
    {
      name: 'Pro',
      price: '$12',
      period: 'per month',
      description: 'For growing teams that ship often.',
      icon: Sparkles,
      features: ['Unlimited members', 'Unlimited projects', 'Advanced filters', 'Priority support', 'Custom fields'],
      recommended: true,
    },
    {
      name: 'Enterprise',
      price: '$49',
      period: 'per month',
      description: 'For organizations with advanced needs.',
      icon: Building,
      features: ['Everything in Pro', 'SSO & SAML', 'Audit logs', 'Dedicated support', 'Custom integrations'],
    },
  ];

  return (
    <>
      <TopBar breadcrumbs={[{ label: 'Billing' }]} />

      <div className="settings-page">
        <div className="settings-wrap">
          <div className="settings-hero">
            <h1>Billing</h1>
            <p>Review your current plan and explore upgrades when your team is ready.</p>
          </div>

          <div className="settings-layout">
            <SettingsNav workspaceId={workspaceId} active="billing" />

            <div>
              <div className="settings-card mb-4">
                <div className="settings-card-header">
                  <div>
                    <h2>Current subscription</h2>
                    <p>You are on the {currentPlan} plan for this workspace.</p>
                  </div>
                </div>
                <div className="settings-card-body">
                  <div className="settings-stat">
                    <div className="settings-stat-icon">
                      <CreditCard size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {currentPlan}
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                        Billing is a placeholder — no payment processing is connected yet.
                      </div>
                    </div>
                    <span
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold"
                      style={{ backgroundColor: 'var(--accent-primary-light)', color: 'var(--accent-primary)' }}
                    >
                      Active
                    </span>
                  </div>
                </div>
              </div>

              <div className="plan-grid">
                {plans.map((plan) => {
                  const Icon = plan.icon;
                  const isCurrent = currentPlan === plan.name;
                  return (
                    <div
                      key={plan.name}
                      className={`plan-card ${plan.recommended ? 'featured' : ''} ${isCurrent ? 'current' : ''}`}
                    >
                      {plan.recommended && <span className="plan-badge">Recommended</span>}

                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                        style={{
                          backgroundColor: plan.recommended ? 'var(--bg-surface)' : 'var(--bg-primary)',
                          color: 'var(--accent-primary)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <Icon size={20} />
                      </div>

                      <h3 className="text-lg font-bold tracking-tight mb-1" style={{ color: 'var(--text-primary)' }}>
                        {plan.name}
                      </h3>
                      <p className="text-xs mb-4" style={{ color: 'var(--text-secondary)' }}>
                        {plan.description}
                      </p>

                      <div className="flex items-baseline gap-1 mb-5">
                        <span className="text-3xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                          {plan.price}
                        </span>
                        <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                          {plan.period}
                        </span>
                      </div>

                      <ul className="space-y-2.5 mb-6 flex-1">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                            <span
                              className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                              style={{ backgroundColor: 'color-mix(in srgb, var(--color-success) 16%, transparent)', color: 'var(--color-success)' }}
                            >
                              <Check size={12} />
                            </span>
                            {feat}
                          </li>
                        ))}
                      </ul>

                      <button
                        className={`ui-control w-full ${isCurrent ? 'ui-btn-secondary' : 'ui-btn-primary'}`}
                        disabled={isCurrent}
                      >
                        {isCurrent ? 'Current plan' : `Upgrade to ${plan.name}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
