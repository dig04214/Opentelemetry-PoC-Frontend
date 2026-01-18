import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { testApi } from '../services/api';
import { useTestStore } from '../store/test-store';
import type { Item } from '../types/api';

export function TestDashboard() {
  const [fetchResult, setFetchResult] = useState<string>('');
  const [axiosResult, setAxiosResult] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const queryClient = useQueryClient();
  const { count, increment } = useTestStore();

  // TanStack Query: 아이템 목록 조회
  const { 
    data: items, 
    isLoading, 
    isError, 
    error 
  } = useQuery<Item[]>({
    queryKey: ['items'],
    queryFn: () => testApi.getItems(),
  });

  // Fetch API: 성공 테스트
  const handleFetchSuccess = async () => {
    try {
      const response = await testApi.getSuccess();
      setFetchResult(`✅ Success: ${response.message}`);
      setErrorMessage('');
    } catch (error) {
      setFetchResult(`❌ Error: ${error}`);
      setErrorMessage(String(error));
    }
  };

  // Fetch API: 400 에러 테스트
  const handleFetch400 = async () => {
    try {
      await testApi.get400Error();
      setFetchResult('Unexpected success');
    } catch {
      setFetchResult(`✅ Expected 400 Error caught`);
      setErrorMessage('');
    }
  };

  // Axios: POST 데이터 전송
  const handleAxiosPost = async () => {
    try {
      const response = await testApi.createItem({ name: 'New Test Item' });
      setAxiosResult(`✅ Created: ${response.data.name} (ID: ${response.data.id})`);
      setErrorMessage('');
      
      // 아이템 목록 갱신
      queryClient.invalidateQueries({ queryKey: ['items'] });
    } catch (error) {
      setAxiosResult(`❌ Error: ${error}`);
      setErrorMessage(String(error));
    }
  };

  // Axios: 500 에러 테스트
  const handleAxios500 = async () => {
    try {
      await testApi.get500ErrorAxios();
      setAxiosResult('Unexpected success');
    } catch {
      setAxiosResult(`✅ Expected 500 Error caught`);
      setErrorMessage('');
    }
  };

  // TanStack Query: 쿼리 무효화 및 refetch
  const handleInvalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['items'] });
  };

  // Error: 강제 에러 발생
  const handleRenderError = () => {
    throw new Error('Test Error: Intentional error for testing Error Boundary');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
          🧪 OpenTelemetry Test Dashboard
        </h1>

        {/* Fetch API Tests */}
        <section className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
            <span className="mr-2">📡</span>
            Fetch API Tests
          </h2>
          <div className="flex gap-4 mb-4">
            <button
              onClick={handleFetchSuccess}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
            >
              GET 200 (Success)
            </button>
            <button
              onClick={handleFetch400}
              className="bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
            >
              GET 400 (Client Error)
            </button>
          </div>
          {fetchResult && (
            <div className="bg-gray-50 rounded p-4 font-mono text-sm">
              {fetchResult}
            </div>
          )}
        </section>

        {/* Axios Tests */}
        <section className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
            <span className="mr-2">📮</span>
            Axios Tests
          </h2>
          <div className="flex gap-4 mb-4">
            <button
              onClick={handleAxiosPost}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
            >
              POST Data
            </button>
            <button
              onClick={handleAxios500}
              className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
            >
              GET 500 (Server Error)
            </button>
          </div>
          {axiosResult && (
            <div className="bg-gray-50 rounded p-4 font-mono text-sm">
              {axiosResult}
            </div>
          )}
        </section>

        {/* TanStack Query Tests */}
        <section className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
            <span className="mr-2">🔄</span>
            TanStack Query Tests
          </h2>
          <div className="flex gap-4 mb-4">
            <button
              onClick={handleInvalidate}
              className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
            >
              Invalidate & Refetch
            </button>
          </div>
          <div className="bg-gray-50 rounded p-4">
            {isLoading && (
              <p className="text-gray-600">🔄 Loading items...</p>
            )}
            {isError && (
              <p className="text-red-600">❌ Error: {String(error)}</p>
            )}
            {items && (
              <div>
                <p className="font-semibold mb-2">Items ({items.length}):</p>
                <ul className="list-disc list-inside space-y-1">
                  {items.map((item) => (
                    <li key={item.id} className="text-sm text-gray-700">
                      {item.name} <span className="text-gray-500">(ID: {item.id})</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Error & State Tests */}
        <section className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
            <span className="mr-2">⚠️</span>
            Error & State Tests
          </h2>
          <div className="flex gap-4 mb-4">
            <button
              onClick={handleRenderError}
              className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
            >
              Render Error
            </button>
            <button
              onClick={increment}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
            >
              Zustand Count: {count}
            </button>
          </div>
          {errorMessage && (
            <div className="bg-red-50 border-l-4 border-red-500 rounded p-4 font-mono text-sm text-red-700">
              {errorMessage}
            </div>
          )}
        </section>

        {/* 정보 섹션 */}
        <div className="mt-8 bg-blue-50 border-l-4 border-blue-500 rounded p-6">
          <h3 className="font-semibold text-blue-900 mb-2">
            📊 OpenTelemetry 로그 확인
          </h3>
          <p className="text-sm text-blue-800">
            모든 네트워크 요청, 상태 변경, 에러가 자동으로 OpenTelemetry를 통해 로그로 기록됩니다.
            <br />
            개발 환경: <span className="font-mono font-semibold">브라우저 콘솔</span>에서 확인
            <br />
            프로덕션 환경: <span className="font-mono font-semibold">/v1/logs</span> 엔드포인트로 전송
          </p>
        </div>
      </div>
    </div>
  );
}
