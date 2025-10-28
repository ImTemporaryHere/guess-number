import { useState } from 'react';
import { useTestingControllerGetDataQuery } from '../../../generated/api';

export function TestConnection() {
  const [shouldFetch, setShouldFetch] = useState(false);
  const { data, error, isLoading, isFetching } = useTestingControllerGetDataQuery(
    undefined,
    {
      skip: !shouldFetch,
    }
  );

  const handleTestBackend = () => {
    setShouldFetch(true);
  };

  return (
    <div>
      <h2>Backend Integration Test</h2>
      <div style={{ marginTop: '1rem' }}>
        <button
          onClick={handleTestBackend}
          style={{
            padding: '12px 24px',
            fontSize: '16px',
            backgroundColor: '#87427d',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
          }}
        >
          Test Backend Integration
        </button>
      </div>

      {isLoading && <p>Loading...</p>}
      {isFetching && <p>Fetching...</p>}
      {error && (
        <div
          style={{
            marginTop: '1rem',
            padding: '1rem',
            backgroundColor: '#fee',
            borderRadius: '6px',
          }}
        >
          <strong>Error:</strong> {JSON.stringify(error, null, 2)}
        </div>
      )}
      {data && (
        <div
          style={{
            marginTop: '1rem',
            padding: '1rem',
            backgroundColor: '#efe',
            borderRadius: '6px',
          }}
        >
          <strong>Response from Backend:</strong>
          <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
