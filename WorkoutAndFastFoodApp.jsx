import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  Plus,
  Trash2,
  Dumbbell,
  UtensilsCrossed,
  Search,
  Download,
  Target,
  Bell,
  CalendarDays,
} from "lucide-react";

// =========================
// Storage
// =========================

const LS_KEY = "wfqg_v2";

function safeParse(s, fallback) {
  if (!s) return fallback;
  try {
    return JSON.parse(s);
  } catch {
    return fallback;
  }
}

// =========================
// Workouts: Templates
// =========================

const MUSCLE_GROUPS = [
  "Full Body",
  "Upper",
  "Lower",
  "Push",
  "Pull",
  "Legs",
  "Chest",
  "Back",
  "Shoulders",
  "Arms",
  "Core",
  "Cardio",
];

const workoutTemplates = [
  {
    id: "tpl-upper-hypertrophy",
    title: "Upper Hypertrophy (60 min)",
    focus: "Upper",
    durationMin: 60,
    intensity: "Moderate",
    exercises: [
      { id: "e1", name: "Incline DB Press", sets: 4, reps: "8–12", rest: "90s" },
      { id: "e2", name: "Chest-Supported Row", sets: 4, reps: "8–12", rest: "90s" },
      { id: "e3", name: "Seated DB Shoulder Press", sets: 3, reps: "8–12", rest: "90s" },
      { id: "e4", name: "Lat Pulldown / Assisted Pull-up", sets: 3, reps: "8–12", rest: "90s" },
      { id: "e5", name: "Cable Fly", sets: 2, reps: "12–15", rest: "60s" },
      { id: "e6", name: "Cable Curl", sets: 3, reps: "10–14", rest: "60s" },
      { id: "e7", name: "Rope Triceps Pressdown", sets: 3, reps: "10–14", rest: "60s" },
    ],
  },
  {
    id: "tpl-lower-strength",
    title: "Lower Strength (55 min)",
    focus: "Lower",
    durationMin: 55,
    intensity: "High",
    exercises: [
      { id: "e1", name: "Back Squat / Hack Squat", sets: 5, reps: "3–5", rest: "2–3 min" },
      { id: "e2", name: "Romanian Deadlift", sets: 4, reps: "6–8", rest: "2 min" },
      { id: "e3", name: "Leg Press", sets: 3, reps: "10–12", rest: "90s" },
      { id: "e4", name: "Hamstring Curl", sets: 3, reps: "10–15", rest: "75s" },
      { id: "e5", name: "Standing Calf Raise", sets: 4, reps: "8–12", rest: "60–75s" },
      { id: "e6", name: "Plank", sets: 3, reps: "45–60s", rest: "60s" },
    ],
  },
  {
    id: "tpl-push",
    title: "Push (Chest/Shoulders/Triceps) (50 min)",
    focus: "Push",
    durationMin: 50,
    intensity: "Moderate",
    exercises: [
      { id: "e1", name: "Bench Press", sets: 4, reps: "5–8", rest: "2 min" },
      { id: "e2", name: "DB Incline Press", sets: 3, reps: "8–12", rest: "90s" },
      { id: "e3", name: "Lateral Raise", sets: 4, reps: "12–20", rest: "60s" },
      { id: "e4", name: "Dips (Assisted if needed)", sets: 3, reps: "6–12", rest: "90s" },
      { id: "e5", name: "Overhead Triceps Extension", sets: 3, reps: "10–14", rest: "60s" },
    ],
  },
  {
    id: "tpl-pull",
    title: "Pull (Back/Biceps) (50 min)",
    focus: "Pull",
    durationMin: 50,
    intensity: "Moderate",
    exercises: [
      { id: "e1", name: "Deadlift (Optional) / Rack Pull", sets: 3, reps: "3–5", rest: "2–3 min" },
      { id: "e2", name: "Pull-ups / Lat Pulldown", sets: 4, reps: "6–12", rest: "90s" },
      { id: "e3", name: "Seated Cable Row", sets: 3, reps: "8–12", rest: "90s" },
      { id: "e4", name: "Rear Delt Fly", sets: 3, reps: "12–20", rest: "60s" },
      { id: "e5", name: "Incline DB Curl", sets: 3, reps: "8–12", rest: "60s" },
    ],
  },
  {
    id: "tpl-conditioning",
    title: "Incline Walk Conditioning (30 min)",
    focus: "Cardio",
    durationMin: 30,
    intensity: "Low",
    exercises: [
      {
        id: "e1",
        name: "Treadmill Incline Walk",
        sets: 1,
        reps: "30 min",
        rest: "—",
        notes: "Example: 10% incline @ 3.0–3.5 mph",
      },
      { id: "e2", name: "Cooldown Walk", sets: 1, reps: "5 min", rest: "—" },
      { id: "e3", name: "Light Mobility", sets: 1, reps: "5–10 min", rest: "—" },
    ],
  },
];

// =========================
// Fast Food Guide: Best Picks + Avoid
// =========================

const fastFoodGuide = [
  // Chick-fil-A
  {
    id: "cfa-grilled-sandwich",
    chain: "Chick-fil-A",
    item: "Grilled Chicken Sandwich",
    order: "Grilled Chicken Sandwich + fruit cup or side salad + water/unsweet tea",
    rating: "Best pick",
    proteinFocus: true,
    lowerCarb: false,
    bloodSugarTip: "Skip fries; avoid sweet sauces.",
    sodiumTip: "Sauces and dressings add sodium—go light.",
    tags: ["grilled", "high protein", "balanced"],
  },
  {
    id: "cfa-grilled-nuggets",
    chain: "Chick-fil-A",
    item: "Grilled Nuggets",
    order: "8–12 ct grilled nuggets + kale crunch (light dressing) + water",
    rating: "Best pick",
    proteinFocus: true,
    lowerCarb: true,
    bloodSugarTip: "Keep dressings light; skip sweet sauces.",
    sodiumTip: "Sauces are the sneaky sodium.",
    tags: ["low carb", "high protein"],
  },
  {
    id: "cfa-fried-sandwich",
    chain: "Chick-fil-A",
    item: "Fried combo meals (sandwich + fries + soda)",
    order: "Avoid on a cut; if you do it, skip fries + soda and keep sauces light",
    rating: "Avoid",
    proteinFocus: false,
    lowerCarb: false,
    bloodSugarTip: "Fried + fries + soda is the spike combo.",
    tags: ["fried", "high calories"],
  },

  // McDonald's
  {
    id: "mcd-egg-mcmuffin",
    chain: "McDonald's",
    item: "Egg McMuffin",
    order: "Egg McMuffin + (optional) extra egg + water/unsweet tea",
    rating: "Best pick",
    proteinFocus: true,
    lowerCarb: false,
    bloodSugarTip: "Skip hash browns and juice.",
    sodiumTip: "Avoid stacking sausage + cheese if BP is a concern.",
    tags: ["breakfast", "quick"],
  },
  {
    id: "mcd-double-hamburger",
    chain: "McDonald's",
    item: "Double Hamburger (no cheese)",
    order: "Double Hamburger (no cheese) + apple slices + water/black coffee",
    rating: "Okay",
    proteinFocus: true,
    lowerCarb: false,
    bloodSugarTip: "For lower carbs: no bun or half bun.",
    sodiumTip: "Skip bacon, keep sauces light, avoid fries.",
    tags: ["customizable", "budget"],
  },
  {
    id: "mcd-desserts",
    chain: "McDonald's",
    item: "Desserts (McFlurry/shakes)",
    order: "Avoid during a cut; choose diet soda, water, or black coffee",
    rating: "Avoid",
    proteinFocus: false,
    lowerCarb: false,
    bloodSugarTip: "Liquid sugar and desserts spike fast.",
    tags: ["sugar", "dessert"],
  },

  // Wendy's
  {
    id: "wendys-chili",
    chain: "Wendy's",
    item: "Chili",
    order: "Small chili + side salad (light dressing) + water",
    rating: "Best pick",
    proteinFocus: true,
    lowerCarb: true,
    bloodSugarTip: "Usually steadier than fries.",
    sodiumTip: "Chili can be salty—balance sodium later.",
    tags: ["warm", "budget", "protein"],
  },
  {
    id: "wendys-big-burgers",
    chain: "Wendy's",
    item: "Big bacon/cheese burgers",
    order: "Avoid during cut; if craving, go single patty, skip bacon and mayo",
    rating: "Avoid",
    proteinFocus: false,
    lowerCarb: true,
    sodiumTip: "Bacon + cheese pushes sodium.",
    tags: ["high calories", "high sodium"],
  },

  // Chipotle
  {
    id: "chipotle-salad",
    chain: "Chipotle",
    item: "Salad bowl (chicken/steak)",
    order: "Salad + chicken/steak + fajita veg + salsa; optional beans; skip rice and chips",
    rating: "Best pick",
    proteinFocus: true,
    lowerCarb: true,
    bloodSugarTip: "Skip rice; keep beans moderate if watching carbs.",
    sodiumTip: "Go easy on queso and cheese.",
    tags: ["custom", "high protein", "low carb"],
  },
  {
    id: "chipotle-burrito",
    chain: "Chipotle",
    item: "Burrito with tortilla + rice + extras",
    order: "Avoid during cut; choose bowl/salad instead",
    rating: "Avoid",
    proteinFocus: false,
    lowerCarb: false,
    bloodSugarTip: "Tortilla + rice is a heavy carb load.",
    tags: ["high carb"],
  },

  // Subway
  {
    id: "subway-protein-bowl",
    chain: "Subway",
    item: "Protein bowl / salad",
    order: "Protein bowl with chicken/turkey + lots of veg + oil/vinegar",
    rating: "Best pick",
    proteinFocus: true,
    lowerCarb: true,
    bloodSugarTip: "Avoid sweet sauces.",
    sodiumTip: "Deli meats can be salty—lean toward chicken.",
    tags: ["portable", "low carb"],
  },

  // Taco Bell
  {
    id: "tb-power-bowl",
    chain: "Taco Bell",
    item: "Power bowl",
    order: "Power bowl + extra chicken; skip or half rice; water",
    rating: "Best pick",
    proteinFocus: true,
    lowerCarb: true,
    bloodSugarTip: "Reduce rice; beans moderate.",
    sodiumTip: "Ask for light cheese/sour cream.",
    tags: ["custom", "low carb"],
  },
  {
    id: "tb-crunchwrap",
    chain: "Taco Bell",
    item: "Crunchwrap, nachos, cheesy combos",
    order: "Avoid on a cut; heavy calories + refined carbs",
    rating: "Avoid",
    proteinFocus: false,
    lowerCarb: false,
    tags: ["high calories", "high carb"],
  },

  // Cook Out
  {
    id: "cookout-grilled",
    chain: "Cook Out",
    item: "Grilled chicken sandwich",
    order: "Grilled chicken sandwich (no mayo) + water; avoid shakes and fries",
    rating: "Okay",
    proteinFocus: true,
    lowerCarb: false,
    bloodSugarTip: "Avoid milkshakes; skip fries and hushpuppies.",
    sodiumTip: "Watch sauces and seasoning.",
    tags: ["local", "custom"],
  },
  {
    id: "cookout-shake",
    chain: "Cook Out",
    item: "Milkshakes",
    order: "Avoid during cut; extremely calorie-dense",
    rating: "Avoid",
    proteinFocus: false,
    lowerCarb: false,
    bloodSugarTip: "High sugar + high calories.",
    tags: ["dessert", "sugar"],
  },

  // Zaxby's
  {
    id: "zaxbys-grilled-salad",
    chain: "Zaxby's",
    item: "Grilled chicken salad",
    order: "Grilled chicken salad + light dressing + water",
    rating: "Best pick",
    proteinFocus: true,
    lowerCarb: true,
    bloodSugarTip: "Skip toast and croutons.",
    sodiumTip: "Sauces and dressings add sodium.",
    tags: ["grilled", "salad"],
  },
  {
    id: "zaxbys-fried-combo",
    chain: "Zaxby's",
    item: "Fried combos (fingers, wings, fries, toast)",
    order: "Avoid on a cut; if you do it, drop fries and toast",
    rating: "Avoid",
    proteinFocus: false,
    lowerCarb: false,
    tags: ["fried", "combo"],
  },

  // Bojangles
  {
    id: "bojangles-grilled",
    chain: "Bojangles",
    item: "Grilled chicken option + green beans",
    order: "Grilled chicken option + green beans + water; skip biscuit",
    rating: "Okay",
    proteinFocus: true,
    lowerCarb: true,
    sodiumTip: "Seasoning can be salty; keep the rest of the day lighter.",
    tags: ["southern"],
  },
  {
    id: "bojangles-biscuits",
    chain: "Bojangles",
    item: "Biscuits, fries, Bo-Berry",
    order: "Avoid during cut; refined carbs + easy excess calories",
    rating: "Avoid",
    proteinFocus: false,
    lowerCarb: false,
    tags: ["high carb"],
  },

  // Burger King
  {
    id: "bk-whopper-custom",
    chain: "Burger King",
    item: "Whopper (custom)",
    order: "Whopper (no mayo/cheese) + water; skip fries and sugary drinks",
    rating: "Okay",
    proteinFocus: true,
    lowerCarb: false,
    sodiumTip: "Skip bacon and extra cheese.",
    tags: ["custom"],
  },
  {
    id: "bk-fries",
    chain: "Burger King",
    item: "Fries + sugary drinks",
    order: "Avoid during cut",
    rating: "Avoid",
    proteinFocus: false,
    lowerCarb: false,
    tags: ["high carb"],
  },

  // KFC
  {
    id: "kfc-grilled",
    chain: "KFC",
    item: "Grilled chicken (where available) + green beans",
    order: "Grilled chicken + green beans + water",
    rating: "Okay",
    proteinFocus: true,
    lowerCarb: true,
    sodiumTip: "Fried breading + sides can be sodium-heavy.",
    tags: ["custom"],
  },
  {
    id: "kfc-fried-bucket",
    chain: "KFC",
    item: "Fried buckets + biscuits + mashed potatoes",
    order: "Avoid during cut",
    rating: "Avoid",
    proteinFocus: false,
    lowerCarb: false,
    tags: ["fried", "high calories"],
  },

  // Panera
  {
    id: "panera-salad",
    chain: "Panera",
    item: "Chicken-based salad (light dressing)",
    order: "Chicken salad + light dressing; skip bread; water",
    rating: "Best pick",
    proteinFocus: true,
    lowerCarb: true,
    sodiumTip: "Soups can be high sodium—use occasionally.",
    tags: ["salad", "lean"],
  },
  {
    id: "panera-mac",
    chain: "Panera",
    item: "Mac and cheese + bakery",
    order: "Avoid during cut",
    rating: "Avoid",
    proteinFocus: false,
    lowerCarb: false,
    tags: ["dense calories"],
  },

  // Starbucks
  {
    id: "sb-egg-bites",
    chain: "Starbucks",
    item: "Egg bites",
    order: "Egg bites + black coffee or americano; skip pastries",
    rating: "Best pick",
    proteinFocus: true,
    lowerCarb: true,
    sodiumTip: "Some breakfast items are salty—avoid stacking multiple.",
    tags: ["breakfast", "low carb"],
  },
  {
    id: "sb-frapp",
    chain: "Starbucks",
    item: "Frappuccinos and sweetened drinks",
    order: "Avoid during cut; pick unsweet or sugar-free options",
    rating: "Avoid",
    proteinFocus: false,
    lowerCarb: false,
    bloodSugarTip: "Liquid sugar spikes fast.",
    tags: ["sugar", "drinks"],
  },

  // Additional chains
  {
    id: "arbys-roast-beef",
    chain: "Arby's",
    item: "Roast beef sandwich (simple)",
    order: "Roast beef sandwich + side salad; skip fries; water",
    rating: "Okay",
    proteinFocus: true,
    lowerCarb: false,
    sodiumTip: "Deli-style meats run salty—keep sauces light.",
    tags: ["simple"],
  },
  {
    id: "dq-blizzards",
    chain: "Dairy Queen",
    item: "Blizzards and shakes",
    order: "Avoid during cut",
    rating: "Avoid",
    proteinFocus: false,
    lowerCarb: false,
    tags: ["dessert", "sugar"],
  },
  {
    id: "fiveguys-burger",
    chain: "Five Guys",
    item: "Bunless burger (single patty)",
    order: "Single patty burger in lettuce wrap + water; skip fries",
    rating: "Okay",
    proteinFocus: true,
    lowerCarb: true,
    sodiumTip: "Avoid bacon and extra cheese if managing BP.",
    tags: ["low carb", "custom"],
  },
  {
    id: "popeyes-blackened",
    chain: "Popeyes",
    item: "Blackened tenders (where available)",
    order: "Blackened tenders + green beans; water",
    rating: "Okay",
    proteinFocus: true,
    lowerCarb: true,
    sodiumTip: "Fast-food chicken can be salty—watch sauces.",
    tags: ["protein"],
  },
  {
    id: "popeyes-fried",
    chain: "Popeyes",
    item: "Fried combos + biscuits",
    order: "Avoid during cut",
    rating: "Avoid",
    proteinFocus: false,
    lowerCarb: false,
    tags: ["fried"],
  },
  {
    id: "dominos-thin",
    chain: "Domino's",
    item: "Thin crust slices + side salad",
    order: "2 thin slices + side salad; water (portion control)",
    rating: "Okay",
    proteinFocus: false,
    lowerCarb: false,
    sodiumTip: "Pizza is sodium-heavy—balance the rest of the day.",
    tags: ["portion"],
  },
  {
    id: "dominos-large",
    chain: "Domino's",
    item: "Large pizzas + cheesy sides",
    order: "Avoid during cut",
    rating: "Avoid",
    proteinFocus: false,
    lowerCarb: false,
    tags: ["high calories"],
  },
];

// =========================
// Helpers
// =========================

const uid = () => Math.random().toString(16).slice(2) + Date.now().toString(16);

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function addDaysISO(baseISO, days) {
  const [y, m, d] = baseISO.split("-").map((x) => parseInt(x, 10));
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function startOfWeekISO(dateISO) {
  const [y, m, d] = dateISO.split("-").map((x) => parseInt(x, 10));
  const dt = new Date(y, m - 1, d);
  const day = dt.getDay();
  const diffToMon = (day + 6) % 7;
  dt.setDate(dt.getDate() - diffToMon);
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatISO(iso) {
  const [y, m, d] = iso.split("-").map((x) => parseInt(x, 10));
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

function downloadJSON(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

function estimateBMR(weightLb, bfPct) {
  const weightKg = weightLb * 0.45359237;
  const bf = clamp(bfPct, 3, 70) / 100;
  const lbmKg = weightKg * (1 - bf);
  return 370 + 21.6 * lbmKg;
}

function activityMultiplier(a) {
  if (a === "sedentary") return 1.2;
  if (a === "light") return 1.375;
  if (a === "moderate") return 1.55;
  return 1.725;
}

function targetCalories(tdee, goal, rateLbPerWeek) {
  const delta = clamp(rateLbPerWeek, 0, 2) * 500;
  if (goal === "cut") return Math.max(1200, Math.round(tdee - delta));
  if (goal === "bulk") return Math.round(tdee + delta);
  return Math.round(tdee);
}

function recommendProtein(weightLb, bfPct, goal) {
  const bf = clamp(bfPct, 3, 70) / 100;
  const lbmLb = weightLb * (1 - bf);
  const perLb = goal === "cut" ? 1.0 : 0.85;
  return Math.round(lbmLb * perLb);
}

function stripParenTitle(title) {
  const idx = title.indexOf("(");
  return idx >= 0 ? title.slice(0, idx).trim() : title;
}

export default function WorkoutAndFastFoodApp() {
  const [tab, setTab] = useState("workouts");

  const [state, setState] = useState(() => {
    const base = startOfWeekISO(todayISO());

    const seedGoals = {
      weightLb: 182,
      bodyFatPct: 18,
      activity: "moderate",
      goal: "cut",
      rateLbPerWeek: 1,
    };

    const seedReminders = [
      {
        id: uid(),
        dateISO: todayISO(),
        title: "Cut calories",
        detail: "Start or adjust calorie target today (see Goals tab).",
        done: false,
      },
    ];

    const seedPlans = [
      {
        id: uid(),
        dateISO: addDaysISO(base, 0),
        templateId: "tpl-upper-hypertrophy",
        title: "Upper Hypertrophy",
        focus: "Upper",
        durationMin: 60,
        completed: false,
        exercises: workoutTemplates.find((t) => t.id === "tpl-upper-hypertrophy").exercises,
      },
      {
        id: uid(),
        dateISO: addDaysISO(base, 1),
        templateId: "tpl-conditioning",
        title: "Incline Walk",
        focus: "Cardio",
        durationMin: 30,
        completed: false,
        exercises: workoutTemplates.find((t) => t.id === "tpl-conditioning").exercises,
      },
      {
        id: uid(),
        dateISO: addDaysISO(base, 2),
        templateId: "tpl-lower-strength",
        title: "Lower Strength",
        focus: "Lower",
        durationMin: 55,
        completed: false,
        exercises: workoutTemplates.find((t) => t.id === "tpl-lower-strength").exercises,
      },
    ];

    const persisted = safeParse(localStorage.getItem(LS_KEY), {});

    return {
      selectedWeekISO: persisted.selectedWeekISO ?? base,
      plans: persisted.plans ?? seedPlans,
      goals: persisted.goals ?? seedGoals,
      reminders: persisted.reminders ?? seedReminders,
    };
  });

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  }, [state]);

  const weekDays = useMemo(() => {
    return new Array(7).fill(0).map((_, i) => {
      const iso = addDaysISO(state.selectedWeekISO, i);
      return { iso, label: formatISO(iso) };
    });
  }, [state.selectedWeekISO]);

  const plansThisWeek = useMemo(() => {
    const start = state.selectedWeekISO;
    const end = addDaysISO(state.selectedWeekISO, 7);
    return state.plans
      .filter((p) => p.dateISO >= start && p.dateISO < end)
      .sort((a, b) => a.dateISO.localeCompare(b.dateISO));
  }, [state.plans, state.selectedWeekISO]);

  const completionPct = useMemo(() => {
    if (!plansThisWeek.length) return 0;
    const done = plansThisWeek.filter((p) => p.completed).length;
    return Math.round((done / plansThisWeek.length) * 100);
  }, [plansThisWeek]);

  const [addDateISO, setAddDateISO] = useState(() => todayISO());
  const [addTemplateId, setAddTemplateId] = useState(workoutTemplates[0].id);
  const [addNotes, setAddNotes] = useState("");

  function addWorkoutFromTemplate() {
    const tpl = workoutTemplates.find((t) => t.id === addTemplateId);
    if (!tpl) return;

    const w = {
      id: uid(),
      dateISO: addDateISO,
      templateId: tpl.id,
      title: stripParenTitle(tpl.title),
      focus: tpl.focus,
      durationMin: tpl.durationMin,
      notes: addNotes.trim() || undefined,
      completed: false,
      exercises: tpl.exercises.map((e) => ({ ...e })),
    };

    setState((s) => ({ ...s, plans: [...s.plans, w] }));
    setAddNotes("");
  }

  function toggleCompleted(id) {
    setState((s) => ({
      ...s,
      plans: s.plans.map((p) => (p.id === id ? { ...p, completed: !p.completed } : p)),
    }));
  }

  function removePlan(id) {
    setState((s) => ({ ...s, plans: s.plans.filter((p) => p.id !== id) }));
  }

  function updatePlanNotes(id, notes) {
    setState((s) => ({
      ...s,
      plans: s.plans.map((p) => (p.id === id ? { ...p, notes } : p)),
    }));
  }

  const bmr = useMemo(() => estimateBMR(state.goals.weightLb, state.goals.bodyFatPct), [state.goals]);
  const tdee = useMemo(() => Math.round(bmr * activityMultiplier(state.goals.activity)), [bmr, state.goals.activity]);
  const calTarget = useMemo(() => targetCalories(tdee, state.goals.goal, state.goals.rateLbPerWeek), [tdee, state.goals.goal, state.goals.rateLbPerWeek]);
  const proteinG = useMemo(() => recommendProtein(state.goals.weightLb, state.goals.bodyFatPct, state.goals.goal), [state.goals]);

  const macroSuggestion = useMemo(() => {
    const fatCals = Math.round(calTarget * 0.25);
    const fatG = Math.round(fatCals / 9);
    const proteinCals = proteinG * 4;
    const carbCals = Math.max(0, calTarget - proteinCals - fatCals);
    const carbG = Math.round(carbCals / 4);
    return { fatG, carbG };
  }, [calTarget, proteinG]);

  const today = todayISO();
  const dueReminders = useMemo(() => {
    return state.reminders
      .filter((r) => !r.done && r.dateISO <= today)
      .sort((a, b) => a.dateISO.localeCompare(b.dateISO));
  }, [state.reminders, today]);

  const [remDate, setRemDate] = useState(todayISO());
  const [remTitle, setRemTitle] = useState("Cut calories");
  const [remDetail, setRemDetail] = useState("Drop or adjust calories according to Goals tab.");

  function addReminder() {
    const r = {
      id: uid(),
      dateISO: remDate,
      title: remTitle.trim() || "Reminder",
      detail: remDetail.trim() || undefined,
      done: false,
    };
    setState((s) => ({ ...s, reminders: [...s.reminders, r] }));
  }

  function toggleReminderDone(id) {
    setState((s) => ({
      ...s,
      reminders: s.reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r)),
    }));
  }

  function removeReminder(id) {
    setState((s) => ({ ...s, reminders: s.reminders.filter((r) => r.id !== id) }));
  }

  async function tryEnableNotifications() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      alert("Notifications are not supported in this browser.");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm !== "granted") {
      alert("Notification permission not granted.");
      return;
    }
    new Notification("Notifications enabled", { body: "You will see reminders while the app is open." });
  }

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    if (dueReminders.length === 0) return;

    const key = `wfqg_notified_${today}`;
    if (localStorage.getItem(key)) return;

    const top = dueReminders[0];
    new Notification(`Reminder: ${top.title}`, { body: top.detail ?? `Due: ${top.dateISO}` });
    localStorage.setItem(key, "1");
  }, [dueReminders, today]);

  const [ffQuery, setFfQuery] = useState("");
  const [ffChain, setFfChain] = useState("all");
  const [ffProteinOnly, setFfProteinOnly] = useState(false);
  const [ffLowerCarbOnly, setFfLowerCarbOnly] = useState(false);
  const [ffRating, setFfRating] = useState("all");

  const chains = useMemo(() => {
    const s = new Set(fastFoodGuide.map((x) => x.chain));
    return ["all", ...Array.from(s).sort((a, b) => a.localeCompare(b))];
  }, []);

  const ffResults = useMemo(() => {
    const q = ffQuery.trim().toLowerCase();
    return fastFoodGuide
      .filter((x) => (ffChain === "all" ? true : x.chain === ffChain))
      .filter((x) => (ffProteinOnly ? x.proteinFocus : true))
      .filter((x) => (ffLowerCarbOnly ? x.lowerCarb : true))
      .filter((x) => (ffRating === "all" ? true : x.rating === ffRating))
      .filter((x) => {
        if (!q) return true;
        const hay = `${x.chain} ${x.item} ${x.order} ${x.notes ?? ""} ${x.tags.join(" ")}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => {
        const c = a.chain.localeCompare(b.chain);
        if (c !== 0) return c;
        const rank = (r) => (r === "Best pick" ? 0 : r === "Okay" ? 1 : 2);
        return rank(a.rating) - rank(b.rating);
      });
  }, [ffQuery, ffChain, ffProteinOnly, ffLowerCarbOnly, ffRating]);

  const chainSummary = useMemo(() => {
    const by = new Map();
    for (const it of fastFoodGuide) {
      if (!by.has(it.chain)) by.set(it.chain, { best: [], avoid: [], okay: [] });
      const b = by.get(it.chain);
      if (it.rating === "Best pick") b.best.push(it);
      else if (it.rating === "Avoid") b.avoid.push(it);
      else b.okay.push(it);
    }
    return Array.from(by.entries())
      .map(([chain, v]) => ({ chain, ...v }))
      .sort((a, b) => a.chain.localeCompare(b.chain));
  }, []);

  return (
    <div className="min-h-screen w-full bg-background">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-2xl border p-2 shadow-sm">
                {tab === "workouts" ? (
                  <Dumbbell className="h-5 w-5" />
                ) : tab === "fastfood" ? (
                  <UtensilsCrossed className="h-5 w-5" />
                ) : (
                  <Target className="h-5 w-5" />
                )}
              </div>
              <h1 className="text-2xl font-semibold tracking-tight">Workout Planner + Fast Food Quick Guide</h1>
            </div>
            <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
              More chains + best picks + avoid list. Goals tab includes weight and estimated body fat for calorie targets.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={() =>
                downloadJSON("workout-fastfood-export.json", {
                  exportedAt: new Date().toISOString(),
                  state,
                })
              }
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        {dueReminders.length > 0 ? (
          <div className="mt-4 rounded-2xl border bg-muted/20 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <div className="mt-0.5 rounded-xl border bg-background p-2">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold">Reminders due</div>
                  <div className="text-xs text-muted-foreground">
                    {dueReminders.slice(0, 3).map((r) => `${r.dateISO}: ${r.title}`).join(" • ")}
                    {dueReminders.length > 3 ? " • …" : ""}
                  </div>
                </div>
              </div>
              <Button variant="outline" onClick={() => setTab("goals")}>Review</Button>
            </div>
          </div>
        ) : null}

        <Tabs value={tab} onValueChange={(v) => setTab(v)} className="mt-6">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="workouts">Workouts</TabsTrigger>
            <TabsTrigger value="goals">Goals + Calories</TabsTrigger>
            <TabsTrigger value="fastfood">Fast Food Guide</TabsTrigger>
          </TabsList>

          <TabsContent value="workouts" className="mt-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <Card className="rounded-2xl shadow-sm lg:col-span-2">
                <CardContent className="p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="text-sm font-medium">Week of</div>
                      <div className="text-lg font-semibold">{formatISO(state.selectedWeekISO)}</div>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="w-44">
                          <Progress value={completionPct} />
                        </div>
                        <div className="text-xs text-muted-foreground">{completionPct}% complete</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button variant="outline" onClick={() => setState((s) => ({ ...s, selectedWeekISO: addDaysISO(s.selectedWeekISO, -7) }))}>
                        Prev
                      </Button>
                      <Button variant="outline" onClick={() => setState((s) => ({ ...s, selectedWeekISO: startOfWeekISO(todayISO()) }))}>
                        This Week
                      </Button>
                      <Button variant="outline" onClick={() => setState((s) => ({ ...s, selectedWeekISO: addDaysISO(s.selectedWeekISO, 7) }))}>
                        Next
                      </Button>
                    </div>
                  </div>

                  <Separator className="my-4" />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {weekDays.map((d) => {
                      const dayPlans = plansThisWeek.filter((p) => p.dateISO === d.iso);
                      return (
                        <div key={d.iso} className="rounded-2xl border p-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-sm font-semibold">{d.label}</div>
                              <div className="text-xs text-muted-foreground">{d.iso}</div>
                            </div>
                            <Badge variant="secondary">{dayPlans.length} planned</Badge>
                          </div>
                          <div className="mt-3 space-y-2">
                            {dayPlans.length === 0 ? (
                              <div className="text-sm text-muted-foreground">No workouts planned.</div>
                            ) : (
                              dayPlans.map((p) => (
                                <div key={p.id} className="rounded-2xl bg-muted/40 p-3">
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <button onClick={() => toggleCompleted(p.id)} className="text-left" aria-label="toggle completed">
                                          <span className={`font-semibold ${p.completed ? "line-through opacity-70" : ""}`}>{p.title}</span>
                                        </button>
                                        <Badge>{p.focus}</Badge>
                                        <Badge variant="outline">{p.durationMin} min</Badge>
                                      </div>
                                      <div className="mt-2 text-xs text-muted-foreground">
                                        {p.exercises.slice(0, 3).map((e) => e.name).join(" • ")}
                                        {p.exercises.length > 3 ? " • …" : ""}
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                      <div className="flex items-center gap-2 rounded-xl border bg-background px-2 py-1">
                                        <Checkbox checked={p.completed} onCheckedChange={() => toggleCompleted(p.id)} aria-label="Completed" />
                                        <span className="text-xs">Done</span>
                                      </div>
                                      <Button variant="ghost" size="icon" onClick={() => removePlan(p.id)} aria-label="Remove workout">
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </div>

                                  <details className="mt-3">
                                    <summary className="cursor-pointer text-sm font-medium">Details</summary>
                                    <div className="mt-2 space-y-2">
                                      <div className="rounded-xl border bg-background p-3">
                                        <div className="text-xs font-semibold text-muted-foreground">Exercises</div>
                                        <ul className="mt-2 space-y-1 text-sm">
                                          {p.exercises.map((e) => (
                                            <li key={e.id} className="flex flex-wrap items-center justify-between gap-2">
                                              <span className="font-medium">{e.name}</span>
                                              <span className="text-xs text-muted-foreground">
                                                {e.sets ? `${e.sets} sets` : ""}
                                                {e.reps ? ` • ${e.reps}` : ""}
                                                {e.rest ? ` • rest ${e.rest}` : ""}
                                              </span>
                                            </li>
                                          ))}
                                        </ul>
                                      </div>

                                      <div className="rounded-xl border bg-background p-3">
                                        <div className="text-xs font-semibold text-muted-foreground">Notes</div>
                                        <Textarea
                                          value={p.notes ?? ""}
                                          onChange={(e) => updatePlanNotes(p.id, e.target.value)}
                                          placeholder="RPE, top set, PRs, pain notes, etc."
                                          className="mt-2 min-h-[72px]"
                                        />
                                      </div>
                                    </div>
                                  </details>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-2xl shadow-sm">
                <CardContent className="p-5">
                  <div className="text-sm font-semibold">Add a workout</div>
                  <p className="mt-1 text-xs text-muted-foreground">Pick a template, choose a date, and drop it into your plan.</p>

                  <div className="mt-4 space-y-3">
                    <div>
                      <div className="mb-1 text-xs font-medium text-muted-foreground">Date</div>
                      <Input type="date" value={addDateISO} onChange={(e) => setAddDateISO(e.target.value)} />
                    </div>

                    <div>
                      <div className="mb-1 text-xs font-medium text-muted-foreground">Template</div>
                      <Select value={addTemplateId} onValueChange={setAddTemplateId}>
                        <SelectTrigger><SelectValue placeholder="Select template" /></SelectTrigger>
                        <SelectContent>
                          {workoutTemplates.map((t) => (
                            <SelectItem key={t.id} value={t.id}>
                              {t.title} — {t.focus}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <div className="mb-1 text-xs font-medium text-muted-foreground">Quick note</div>
                      <Textarea value={addNotes} onChange={(e) => setAddNotes(e.target.value)} className="min-h-[84px]" />
                    </div>

                    <Button onClick={addWorkoutFromTemplate} className="w-full gap-2">
                      <Plus className="h-4 w-4" />
                      Add to plan
                    </Button>

                    <Separator className="my-2" />

                    <div className="space-y-2">
                      <div className="text-sm font-semibold">Quick rules</div>
                      <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                        <li>Strength: keep 1–3 reps in reserve on most sets; push hard on the last set only.</li>
                        <li>Cut: prioritize protein + steps/cardio consistency before bigger changes.</li>
                        <li>Progress: add 1 rep or 2.5–5 lb weekly if form stays clean.</li>
                      </ul>
                      <Button variant="outline" className="w-full" onClick={() => setTab("goals")}>
                        Open Goals + Calories
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="goals" className="mt-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <Card className="rounded-2xl shadow-sm lg:col-span-2">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Target className="h-5 w-5" />
                        <div className="text-sm font-semibold">Body metrics → calorie target</div>
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        Enter estimated body fat and weight. The app estimates BMR/TDEE and suggests calories + macros.
                      </div>
                    </div>
                    <Button variant="outline" onClick={() => downloadJSON("goals.json", state.goals)} className="gap-2">
                      <Download className="h-4 w-4" /> Export
                    </Button>
                  </div>

                  <Separator className="my-4" />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border p-4">
                      <div className="text-xs font-semibold text-muted-foreground">Weight (lb)</div>
                      <Input type="number" value={state.goals.weightLb} onChange={(e) => setState((s) => ({ ...s, goals: { ...s.goals, weightLb: Number(e.target.value || 0) } }))} className="mt-2" />
                    </div>
                    <div className="rounded-2xl border p-4">
                      <div className="text-xs font-semibold text-muted-foreground">Estimated Body Fat (%)</div>
                      <Input type="number" value={state.goals.bodyFatPct} onChange={(e) => setState((s) => ({ ...s, goals: { ...s.goals, bodyFatPct: Number(e.target.value || 0) } }))} className="mt-2" />
                    </div>
                    <div className="rounded-2xl border p-4">
                      <div className="text-xs font-semibold text-muted-foreground">Activity level</div>
                      <Select value={state.goals.activity} onValueChange={(v) => setState((s) => ({ ...s, goals: { ...s.goals, activity: v } }))}>
                        <SelectTrigger className="mt-2"><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sedentary">Sedentary</SelectItem>
                          <SelectItem value="light">Light</SelectItem>
                          <SelectItem value="moderate">Moderate</SelectItem>
                          <SelectItem value="very">Very active</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="rounded-2xl border p-4">
                      <div className="text-xs font-semibold text-muted-foreground">Goal</div>
                      <Select value={state.goals.goal} onValueChange={(v) => setState((s) => ({ ...s, goals: { ...s.goals, goal: v } }))}>
                        <SelectTrigger className="mt-2"><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cut">Cut</SelectItem>
                          <SelectItem value="maintain">Maintain</SelectItem>
                          <SelectItem value="bulk">Lean bulk</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="rounded-2xl border p-4 sm:col-span-2">
                      <div className="text-xs font-semibold text-muted-foreground">Rate (lb/week)</div>
                      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <Input type="number" value={state.goals.rateLbPerWeek} onChange={(e) => setState((s) => ({ ...s, goals: { ...s.goals, rateLbPerWeek: Number(e.target.value || 0) } }))} />
                        <div className="text-xs text-muted-foreground sm:col-span-2">Cut: 0.5–1.5 is typical. Bulk: 0.25–0.5 is typical.</div>
                      </div>
                    </div>
                  </div>

                  <Separator className="my-4" />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border p-4">
                      <div className="text-xs font-semibold text-muted-foreground">Estimated BMR</div>
                      <div className="mt-2 text-2xl font-semibold">{Math.round(bmr)}</div>
                      <div className="text-xs text-muted-foreground">kcal/day</div>
                    </div>
                    <div className="rounded-2xl border p-4">
                      <div className="text-xs font-semibold text-muted-foreground">Estimated TDEE</div>
                      <div className="mt-2 text-2xl font-semibold">{tdee}</div>
                      <div className="text-xs text-muted-foreground">kcal/day</div>
                    </div>
                    <div className="rounded-2xl border p-4">
                      <div className="text-xs font-semibold text-muted-foreground">Suggested calories</div>
                      <div className="mt-2 text-2xl font-semibold">{calTarget}</div>
                      <div className="text-xs text-muted-foreground">kcal/day</div>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl bg-muted/30 p-4">
                      <div className="text-xs font-semibold text-muted-foreground">Protein</div>
                      <div className="mt-1 text-xl font-semibold">{proteinG} g</div>
                    </div>
                    <div className="rounded-2xl bg-muted/30 p-4">
                      <div className="text-xs font-semibold text-muted-foreground">Carbs (est.)</div>
                      <div className="mt-1 text-xl font-semibold">{macroSuggestion.carbG} g</div>
                    </div>
                    <div className="rounded-2xl bg-muted/30 p-4">
                      <div className="text-xs font-semibold text-muted-foreground">Fats (est.)</div>
                      <div className="mt-1 text-xl font-semibold">{macroSuggestion.fatG} g</div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl border p-4 text-sm text-muted-foreground">
                    <div className="font-semibold text-foreground">Reminder use</div>
                    <ul className="mt-2 list-disc space-y-1 pl-5">
                      <li>Add dates like “start cut”, “drop 150 kcal”, or “diet break”.</li>
                      <li>Notifications can show while the app is open (browser limitation).</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-2xl shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="h-5 w-5" />
                      <div>
                        <div className="text-sm font-semibold">Reminders</div>
                        <div className="text-xs text-muted-foreground">Dates to cut calories, diet breaks, etc.</div>
                      </div>
                    </div>
                    <Button variant="outline" onClick={tryEnableNotifications} className="gap-2">
                      <Bell className="h-4 w-4" /> Enable
                    </Button>
                  </div>

                  <Separator className="my-4" />

                  <div className="space-y-3">
                    <div className="rounded-2xl border p-3">
                      <div className="text-xs font-semibold text-muted-foreground">Add reminder</div>
                      <div className="mt-2 space-y-2">
                        <Input type="date" value={remDate} onChange={(e) => setRemDate(e.target.value)} />
                        <Input value={remTitle} onChange={(e) => setRemTitle(e.target.value)} placeholder="Title" />
                        <Textarea value={remDetail} onChange={(e) => setRemDetail(e.target.value)} placeholder="Details (optional)" />
                        <Button onClick={addReminder} className="w-full gap-2">
                          <Plus className="h-4 w-4" /> Add
                        </Button>
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-semibold">Upcoming / Due</div>
                      <div className="mt-2 space-y-2">
                        {state.reminders
                          .slice()
                          .sort((a, b) => a.dateISO.localeCompare(b.dateISO))
                          .map((r) => (
                            <div key={r.id} className="rounded-2xl border p-3">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant={r.done ? "secondary" : r.dateISO <= today ? "default" : "outline"}>{r.dateISO}</Badge>
                                    <div className={`text-sm font-semibold ${r.done ? "line-through opacity-70" : ""}`}>{r.title}</div>
                                  </div>
                                  {r.detail ? <div className="mt-1 text-xs text-muted-foreground">{r.detail}</div> : null}
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="flex items-center gap-2 rounded-xl border bg-background px-2 py-1">
                                    <Checkbox checked={r.done} onCheckedChange={() => toggleReminderDone(r.id)} />
                                    <span className="text-xs">Done</span>
                                  </div>
                                  <Button variant="ghost" size="icon" onClick={() => removeReminder(r.id)} aria-label="Remove reminder">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-muted/20 p-3 text-xs text-muted-foreground">
                      Browser note: notifications can fire while the app is open.
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="fastfood" className="mt-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <Card className="rounded-2xl shadow-sm lg:col-span-1">
                <CardContent className="p-5">
                  <div className="text-sm font-semibold">Filters</div>
                  <div className="mt-4 space-y-3">
                    <div>
                      <div className="mb-1 text-xs font-medium text-muted-foreground">Search</div>
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input value={ffQuery} onChange={(e) => setFfQuery(e.target.value)} placeholder="grilled, salad, breakfast…" className="pl-9" />
                      </div>
                    </div>

                    <div>
                      <div className="mb-1 text-xs font-medium text-muted-foreground">Chain</div>
                      <Select value={ffChain} onValueChange={setFfChain}>
                        <SelectTrigger><SelectValue placeholder="Select chain" /></SelectTrigger>
                        <SelectContent>
                          {chains.map((c) => (
                            <SelectItem key={c} value={c}>
                              {c === "all" ? "All chains" : c}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <div className="mb-1 text-xs font-medium text-muted-foreground">Rating</div>
                      <Select value={ffRating} onValueChange={(v) => setFfRating(v)}>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="Best pick">Best pick</SelectItem>
                          <SelectItem value="Okay">Okay</SelectItem>
                          <SelectItem value="Avoid">Avoid</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center gap-2 rounded-2xl border p-3">
                      <Checkbox checked={ffProteinOnly} onCheckedChange={(v) => setFfProteinOnly(Boolean(v))} />
                      <div>
                        <div className="text-sm font-medium">Protein-focused only</div>
                        <div className="text-xs text-muted-foreground">Anchors the meal around protein</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-2xl border p-3">
                      <Checkbox checked={ffLowerCarbOnly} onCheckedChange={(v) => setFfLowerCarbOnly(Boolean(v))} />
                      <div>
                        <div className="text-sm font-medium">Lower-carb only</div>
                        <div className="text-xs text-muted-foreground">Fewer refined carbs</div>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <div className="text-sm font-semibold">Default playbook</div>
                      <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                        <li>Drink: water, unsweet tea, black coffee.</li>
                        <li>Side: fruit, salad, veggies. Skip fries and sugary sides.</li>
                        <li>Sauce: go light; avoid sweet sauces and heavy dressings.</li>
                        <li>BP/sodium: skip bacon and extra cheese; balance sodium later.</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-2xl shadow-sm lg:col-span-2">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold">Best picks + Avoid list</div>
                      <div className="text-xs text-muted-foreground">{ffResults.length} matching items</div>
                    </div>
                    <Button variant="secondary" onClick={() => downloadJSON("fast-food-guide.json", { filters: { ffQuery, ffChain, ffProteinOnly, ffLowerCarbOnly, ffRating }, items: ffResults })} className="gap-2">
                      <Download className="h-4 w-4" /> Export
                    </Button>
                  </div>

                  <Separator className="my-4" />

                  <div className="space-y-3">
                    <details className="rounded-2xl border p-4" open={ffChain === "all" && !ffQuery}>
                      <summary className="cursor-pointer text-sm font-semibold">Chain quicklists (best vs avoid)</summary>
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {chainSummary.map((c) => (
                          <div key={c.chain} className="rounded-2xl border bg-muted/10 p-3">
                            <div className="flex items-center justify-between">
                              <div className="text-sm font-semibold">{c.chain}</div>
                              <div className="flex gap-2">
                                <Badge>Best {c.best.length}</Badge>
                                <Badge variant="secondary">Avoid {c.avoid.length}</Badge>
                              </div>
                            </div>
                            <div className="mt-2 text-xs text-muted-foreground">Best picks</div>
                            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                              {c.best.slice(0, 3).map((x) => (<li key={x.id}>{x.item}</li>))}
                              {c.best.length > 3 ? <li className="text-muted-foreground">…</li> : null}
                            </ul>
                            <div className="mt-2 text-xs text-muted-foreground">Avoid</div>
                            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                              {c.avoid.slice(0, 2).map((x) => (<li key={x.id}>{x.item}</li>))}
                              {c.avoid.length > 2 ? <li className="text-muted-foreground">…</li> : null}
                            </ul>
                            <div className="mt-3">
                              <Button variant="outline" className="w-full" onClick={() => setFfChain(c.chain)}>Filter to {c.chain}</Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </details>

                    {ffResults.map((x) => (
                      <div key={x.id} className="rounded-2xl border p-4">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="text-sm font-semibold">{x.chain}</div>
                              <Badge variant="outline">{x.item}</Badge>
                              <Badge variant={x.rating === "Best pick" ? "default" : x.rating === "Okay" ? "secondary" : "outline"}>{x.rating}</Badge>
                              {x.proteinFocus ? <Badge>High protein</Badge> : null}
                              {x.lowerCarb ? <Badge variant="secondary">Lower carb</Badge> : null}
                            </div>
                            <div className="mt-2 text-sm">{x.order}</div>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {x.tags.map((t) => (<Badge key={t} variant="secondary">{t}</Badge>))}
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="rounded-xl bg-muted/40 p-3">
                            <div className="text-xs font-semibold text-muted-foreground">Blood sugar tip</div>
                            <div className="mt-1 text-sm">{x.bloodSugarTip ?? "Keep carbs reasonable and avoid sugary drinks."}</div>
                          </div>
                          <div className="rounded-xl bg-muted/40 p-3">
                            <div className="text-xs font-semibold text-muted-foreground">BP / sodium tip</div>
                            <div className="mt-1 text-sm">{x.sodiumTip ?? "Watch salty add-ons; choose simpler builds."}</div>
                          </div>
                        </div>

                        {x.notes ? (
                          <div className="mt-3 rounded-xl border bg-background p-3">
                            <div className="text-xs font-semibold text-muted-foreground">Notes</div>
                            <div className="mt-1 text-sm text-muted-foreground">{x.notes}</div>
                          </div>
                        ) : null}
                      </div>
                    ))}

                    {ffResults.length === 0 ? (
                      <div className="rounded-2xl border p-6 text-sm text-muted-foreground">No matches. Remove filters or search a chain name.</div>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-8 rounded-2xl border bg-muted/20 p-4 text-xs text-muted-foreground">
          <div className="font-medium text-foreground">Disclaimer</div>
          <p className="mt-1">
            General fitness and nutrition guidance only—not medical advice. For prediabetes or BP meds, verify nutrition in official restaurant calculators
            and follow clinician guidance.
          </p>
        </div>
      </div>
    </div>
  );
}
