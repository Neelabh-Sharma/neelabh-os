import { Component, type ReactNode } from 'react';
import { ErrorState } from './ui';

interface Props {
  children: ReactNode;
  name: string;
}
interface State {
  error: Error | null;
}

/** Keeps a crash inside one app window from taking down the whole desktop. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <ErrorState title={`${this.props.name} ran into a problem`} body="The rest of the desktop is unaffected. You can restart the app." onRetry={() => this.setState({ error: null })} />
      );
    }
    return this.props.children;
  }
}
