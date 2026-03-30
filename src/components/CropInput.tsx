import { useState } from "react";

interface Props {
  crops: string[];
  setCrops: (crops: string[]) => void;
}

const CropInput = ({ crops, setCrops }: Props) => {
  const [newCrop, setNewCrop] = useState("");

  const addCrop = () => {
    if (!newCrop.trim()) return;

    setCrops([...crops, newCrop.trim()]);
    setNewCrop("");
  };

  const updateCrop = (value: string, index: number) => {
    const updated = [...crops];
    updated[index] = value;
    setCrops(updated);
  };

  const removeCrop = (index: number) => {
    const updated = crops.filter((_, i) => i !== index);
    setCrops(updated);
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-foreground">
        အဓိက သီးနှံများ
      </p>

      {crops.map((crop, index) => (
        <div key={index} className="flex gap-2">
          <input
            value={crop}
            onChange={(e) => updateCrop(e.target.value, index)}
            placeholder="သီးနှံထည့်ပါ"
            className="flex-1 px-3 py-2 rounded-lg border bg-background text-foreground"
          />

          <button
            onClick={() => removeCrop(index)}
            className="px-3 py-2 rounded-lg bg-red-500 text-white"
          >
            ✕
          </button>
        </div>
      ))}

      {/* Add new crop */}
      <div className="flex gap-2 mt-2">
        <input
          value={newCrop}
          onChange={(e) => setNewCrop(e.target.value)}
          placeholder="သီးနှံအသစ်ထည့်ပါ"
          className="flex-1 px-3 py-2 rounded-lg border"
        />

        <button
          onClick={addCrop}
          className="px-3 py-2 rounded-lg bg-primary text-white"
        >
          +
        </button>
      </div>
    </div>
  );
};

export default CropInput;