import { TestConnection } from '../features/test-connection';

export function App() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Guess Number - Frontend</h1>
      <div style={{ marginTop: '2rem' }}>
        <TestConnection />
      </div>
    </div>
  );
}

export default App;
