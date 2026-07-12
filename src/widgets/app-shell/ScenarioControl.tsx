import { FlaskConical } from 'lucide-react';
import { useMockScenario, type MockScenario } from '@/mocks/scenario';

const labels: Record<MockScenario, string> = {
  normal: '正常',
  slow: '慢速',
  offline: '离线',
  'random-failure': '随机失败',
};
export function ScenarioControl() {
  const { scenario, setScenario } = useMockScenario();
  return (
    <label className="scenario-control">
      <FlaskConical size={15} />
      <span>API 场景</span>
      <select
        value={scenario}
        onChange={(event) => setScenario(event.target.value as MockScenario)}
      >
        {Object.entries(labels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
