import { Component, type ReactNode } from 'react';

/** A stale lazy chunk after deployment should offer recovery, not an empty workspace. */
export class RouteBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section role="alert" className="mx-auto max-w-lg p-6">
        <h1 className="text-xl font-semibold">This screen couldn’t be loaded.</h1>
        <p className="my-3">
          Check your connection and reload. This does not clear your local profile.
        </p>
        <button
          type="button"
          className="rounded border px-3 py-2"
          onClick={() => window.location.reload()}
        >
          Reload CareerOS
        </button>
      </section>
    );
  }
}
