
import React from 'react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart,
  Area
} from 'recharts';
import { BatteryDataPoint } from '../types';

interface BatteryChartProps {
  data: BatteryDataPoint[];
}

const BatteryChart: React.FC<BatteryChartProps> = ({ data }) => {
  // Samplings-Logik: Desktop-Apps sollten flüssig bleiben
  const displayData = data.length > 5000 
    ? data.filter((_, i) => i % Math.ceil(data.length / 2000) === 0) 
    : data;

  return (
    <div className="w-full h-[450px] bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-tighter">Entladungskurve</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Spannung (mV) / Kapazität (mAh)</p>
        </div>
        <div className="flex gap-2">
          <div className="px-2 py-1 rounded bg-slate-50 text-[10px] font-bold text-slate-500 border border-slate-100">
            AUTO-SCALE
          </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <AreaChart
          data={displayData}
          margin={{ top: 0, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorVoltage" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="capacity" 
            tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: '600' }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis 
            domain={['auto', 'auto']}
            tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: '600' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            cursor={{ stroke: '#3b82f6', strokeWidth: 1 }}
            contentStyle={{ 
              borderRadius: '12px', 
              border: '1px solid #e2e8f0', 
              boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
              fontSize: '12px',
              fontWeight: 'bold'
            }}
            labelFormatter={(v) => `${v} mAh`}
          />
          <Area 
            type="monotone" 
            dataKey="voltage" 
            stroke="#3b82f6" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorVoltage)" 
            animationDuration={800}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0, fill: '#1d4ed8' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BatteryChart;
