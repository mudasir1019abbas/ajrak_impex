"use client";

import { useState } from "react";
import AdminIcon from "@/components/admin/icons";
import { Modal } from "@/components/admin/common/ConfirmDialog";
import RichChart from "@/components/admin/content/RichChart";

const DEFAULT_CONFIG = {
  type: "bar",
  title: "New Chart",
  labels: ["Jan", "Feb", "Mar"],
  datasets: [{ label: "Series 1", values: [12, 19, 8], color: "#1D3A6B" }],
  showLegend: true,
};

export default function ChartDialog({ config, onSave, onClose }) {
  const [value, setValue] = useState(() => ({
    ...DEFAULT_CONFIG,
    ...(config || {}),
    labels: config?.labels?.length ? [...config.labels] : [...DEFAULT_CONFIG.labels],
    datasets: config?.datasets?.length ? config.datasets.map((item) => ({ ...item, values: [...(item.values || [])] })) : DEFAULT_CONFIG.datasets.map((item) => ({ ...item, values: [...item.values] })),
  }));

  function updateLabel(index, label) {
    setValue((current) => ({ ...current, labels: current.labels.map((item, i) => (i === index ? label : item)) }));
  }

  function updateValue(datasetIndex, valueIndex, raw) {
    setValue((current) => ({
      ...current,
      datasets: current.datasets.map((dataset, i) =>
        i === datasetIndex
          ? { ...dataset, values: dataset.values.map((item, j) => (j === valueIndex ? Number(raw) || 0 : item)) }
          : dataset
      ),
    }));
  }

  return (
    <Modal title="Insert Chart" onClose={onClose} wide>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block font-semibold">Chart type</span>
              <select value={value.type} onChange={(event) => setValue({ ...value, type: event.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2">
                <option value="bar">Bar</option><option value="line">Line</option><option value="pie">Pie</option><option value="doughnut">Doughnut</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block font-semibold">Title</span>
              <input value={value.title} maxLength={160} onChange={(event) => setValue({ ...value, title: event.target.value })} className="w-full rounded-md border border-slate-300 px-3 py-2" />
            </label>
          </div>
          <label className="flex items-center gap-2 font-semibold">
            <input type="checkbox" checked={value.showLegend} onChange={(event) => setValue({ ...value, showLegend: event.target.checked })} />
            Show legend
          </label>
          <div>
            <p className="mb-2 font-semibold">Labels</p>
            <div className="flex flex-wrap gap-2">
              {value.labels.map((label, index) => (
                <div key={index} className="flex items-center gap-1">
                  <input aria-label={`Label ${index + 1}`} value={label} maxLength={80} onChange={(event) => updateLabel(index, event.target.value)} className="w-24 rounded-md border border-slate-300 px-2 py-1.5" />
                  <button type="button" aria-label={`Remove label ${index + 1}`} onClick={() => setValue({ ...value, labels: value.labels.filter((_, i) => i !== index), datasets: value.datasets.map((dataset) => ({ ...dataset, values: dataset.values.filter((_, i) => i !== index) })) })} className="text-maroon-700"><AdminIcon name="close" className="h-3.5 w-3.5" /></button>
                </div>
              ))}
              <button type="button" onClick={() => setValue({ ...value, labels: [...value.labels, `Label ${value.labels.length + 1}`], datasets: value.datasets.map((dataset) => ({ ...dataset, values: [...dataset.values, 0] })) })} className="rounded-md bg-slate-100 px-2.5 py-1.5 text-xs font-semibold">+ Label</button>
            </div>
          </div>
          <div>
            <p className="mb-2 font-semibold">Datasets</p>
            <div className="max-h-64 space-y-3 overflow-y-auto">
              {value.datasets.map((dataset, datasetIndex) => (
                <div key={datasetIndex} className="rounded-lg border border-slate-200 p-3">
                  <div className="flex gap-2">
                    <input aria-label={`Dataset ${datasetIndex + 1} name`} value={dataset.label} maxLength={80} onChange={(event) => setValue({ ...value, datasets: value.datasets.map((item, i) => (i === datasetIndex ? { ...item, label: event.target.value } : item)) })} className="min-w-0 flex-1 rounded-md border border-slate-300 px-2 py-1.5" />
                    <input aria-label={`Dataset ${datasetIndex + 1} colour`} type="color" value={dataset.color} onChange={(event) => setValue({ ...value, datasets: value.datasets.map((item, i) => (i === datasetIndex ? { ...item, color: event.target.value } : item)) })} className="h-9 w-12 rounded border border-slate-300" />
                    <button type="button" aria-label={`Remove dataset ${datasetIndex + 1}`} onClick={() => setValue({ ...value, datasets: value.datasets.filter((_, i) => i !== datasetIndex) })} className="text-maroon-700"><AdminIcon name="trash" className="h-4 w-4" /></button>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {value.labels.map((_, valueIndex) => (
                      <input key={valueIndex} aria-label={`${dataset.label} value ${valueIndex + 1}`} type="number" value={dataset.values[valueIndex] ?? 0} onChange={(event) => updateValue(datasetIndex, valueIndex, event.target.value)} className="w-full rounded-md border border-slate-300 px-2 py-1.5" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setValue({ ...value, datasets: [...value.datasets, { label: `Series ${value.datasets.length + 1}`, values: value.labels.map(() => 0), color: "#7A1C2A" }] })} className="mt-3 rounded-md bg-slate-100 px-3 py-2 text-xs font-semibold">+ Dataset</button>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Preview</p>
          <RichChart config={value} compact />
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onClose} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold">Cancel</button>
        <button type="button" onClick={() => onSave(value)} className="rounded-md bg-maroon-700 px-4 py-2 text-sm font-semibold text-white">Insert Chart</button>
      </div>
    </Modal>
  );
}
