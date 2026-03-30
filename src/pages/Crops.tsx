import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Search, Sprout, TrendingUp, Droplets, CloudSun, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BottomNav from "@/components/BottomNav";

const Crops = () => {
  const navigate = useNavigate();
  const [crops, setCrops] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [weather] = useState({ temp: 34, condition: "Sunny" }); // Mock weather
  const [isLoading, setIsLoading] = useState(true);

  // 1. Logic to calculate dynamic stats based on specific crop needs
  const calculateCropStats = (crop) => {
    let healthImpact = 0;
    let waterNeeds = "လုံလောက်";
    
    // Dynamic Health Logic: Heat sensitive vs Heat tolerant
    if (weather.temp > 33) {
      if (["စပါး", "အာလူး", "ကြက်သွန်"].includes(crop.name)) {
        healthImpact = -8; // Heat sensitive crops lose health
        waterNeeds = "ရေလောင်းရန်လို";
      } else if (["နှမ်း", "နေကြာ", "ဝါ"].includes(crop.name)) {
        healthImpact = +3; // Heat tolerant crops thrive
        waterNeeds = "ပုံမှန်";
      }
    }

    const dynamicHealth = Math.min(100, Math.max(0, crop.baseHealth + healthImpact));
    const daysRemaining = Math.max(0, crop.totalDuration - crop.daysPassed);

    return { 
      ...crop, 
      health: dynamicHealth, 
      daysLeft: daysRemaining,
      waterStatus: waterNeeds 
    };
  };

  useEffect(() => {
    const fetchCrops = async () => {
      try {
        setIsLoading(true);
        // Simulate API loading
        await new Promise((resolve) => setTimeout(resolve, 800));

        const savedCrops = [
          { id: 1, name: "စပါး", stage: "ပွင့်ချိန်", baseHealth: 90, icon: "🌾", totalDuration: 120, daysPassed: 75 },
          { id: 2, name: "နှမ်း", stage: "ရိတ်သိမ်းချိန်", baseHealth: 95, icon: "🌻", totalDuration: 90, daysPassed: 85 },
          { id: 3, name: "ပဲစင်းငုံ", stage: "အသီးထွက်ချိန်", baseHealth: 85, icon: "🫘", totalDuration: 150, daysPassed: 130 },
          { id: 4, name: "ငရုတ်", stage: "ကြီးထွားချိန်", baseHealth: 72, icon: "🌶️", totalDuration: 100, daysPassed: 40 },
          { id: 5, name: "ပြောင်း", stage: "ဖူးချိန်", baseHealth: 88, icon: "🌽", totalDuration: 110, daysPassed: 95 },
          { id: 6, name: "မြေပဲ", stage: "ဥချချိန်", baseHealth: 92, icon: "🥜", totalDuration: 100, daysPassed: 75 },
          { id: 7, name: "ကြက်သွန်", stage: "ဥကြီးထွားချိန်", baseHealth: 65, icon: "🧅", totalDuration: 90, daysPassed: 78 },
          { id: 8, name: "နေကြာ", stage: "ပွင့်ချိန်", baseHealth: 96, icon: "🌻", totalDuration: 100, daysPassed: 90 },
          { id: 9, name: "ဝါ", stage: "သီးပွင့်ချိန်", baseHealth: 82, icon: "☁️", totalDuration: 180, daysPassed: 140 },
          { id: 10, name: "အာလူး", stage: "ပျိုးပင်အဆင့်", baseHealth: 85, icon: "🥔", totalDuration: 90, daysPassed: 30 },
        ];

        const dynamicCrops = savedCrops.map(crop => calculateCropStats(crop));
        setCrops(dynamicCrops);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCrops();
  }, [weather]);

  // Filtering logic for the search bar
  const filteredCrops = crops.filter(crop => 
    crop.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header & Search */}
      <div className="gradient-hero px-5 pt-12 pb-6 rounded-b-[32px]">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="p-2 bg-white/10 rounded-xl text-primary-foreground">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold text-primary-foreground">သီးနှံ အခြေအနေ</h1>
          </div>
          <div className="flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-full text-primary-foreground text-sm backdrop-blur-md">
             <CloudSun className="w-4 h-4" />
             <span>{weather.temp}°C</span>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
          <input 
            type="text"
            placeholder="သီးနှံအမည် ရှာဖွေရန်..."
            className="w-full bg-white/10 border border-white/20 rounded-2xl py-3 pl-11 pr-4 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/30"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="px-5 mt-6 space-y-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="animate-spin text-primary w-8 h-8" />
            <p className="text-sm text-muted-foreground">ဒေတာများ ရယူနေသည်...</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredCrops.map((crop) => (
              <motion.div
                key={crop.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-card rounded-3xl p-5 shadow-sm border border-border"
              >
                <div className="flex items-start gap-4">
                  <div className="text-4xl bg-muted/50 w-14 h-14 flex items-center justify-center rounded-2xl shadow-inner">
                    {crop.icon}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-bold text-lg text-foreground">{crop.name}</h3>
                      <span className="text-[10px] uppercase tracking-tighter bg-primary/10 text-primary px-2.5 py-1 rounded-lg font-bold">
                        {crop.stage}
                      </span>
                    </div>

                    <div className="space-y-4">
                      {/* Dynamic Health Bar */}
                      <div>
                        <div className="flex justify-between text-[11px] mb-1.5">
                          <span className="text-muted-foreground flex items-center gap-1">
                            <TrendingUp className="w-3 h-3 text-green-500" /> ကျန်းမာရေး
                          </span>
                          <span className="font-bold">{crop.health}%</span>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${crop.health}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className={`h-full ${
                                crop.health < 70 ? 'bg-red-500' : 
                                crop.health < 85 ? 'bg-orange-500' : 
                                'bg-green-500'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-3 border-t border-dashed border-border/60">
                         <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                            <Droplets className={`w-3.5 h-3.5 ${crop.waterStatus === "လုံလောက်" ? "text-blue-500" : "text-red-400"}`} />
                            <span>{crop.waterStatus}</span>
                         </div>
                         <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                            <Sprout className="w-3.5 h-3.5" />
                            <span>ရိတ်သိမ်းရန် {crop.daysLeft} ရက်</span>
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
      <BottomNav />
    </div>
  );
};

export default Crops;
