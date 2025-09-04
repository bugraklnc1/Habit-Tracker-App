import React, { useState, useEffect, useMemo } from 'react';

// --- Helper Functions & Constants ---
const getFormattedDate = (date) => date.toISOString().split('T')[0];
const getDayOfWeek = (date) => (date.getDay() + 6) % 7;
const isToday = (date) => getFormattedDate(date) === getFormattedDate(new Date());

const SHOP_ITEMS = [
  { id: 'walker', icon: '🚶‍♂️', name: 'Walker', price: 0, description: "Every journey begins with a single step." },
  { id: 'runner', icon: '🏃‍♂️', name: 'Runner', price: 150, description: "Now you're finding your rhythm." },
  { id: 'cyclist', icon: '🚴‍♀️', name: 'Cyclist', price: 300, description: "Start picking up the pace." },
  { id: 'scooter', icon: '🛴', name: 'Scooter', price: 450, description: "Reach your goals in style." },
  { id: 'car', icon: '🚗', name: 'Car', price: 700, description: "Now you're moving at full speed." },
  { id: 'racecar', icon: '🏎️', name: 'Race Car', price: 1000, description: "Your streaks are record-breaking!" },
  { id: 'rocket', icon: '🚀', name: 'Rocket', price: 1500, description: "The sky is the limit!" },
];

const EMOJI_OPTIONS = ['💪', '📖', '💧', '🧘‍♂️', '🏋️‍♀️', '🥗', '🚶‍♂️', '🏃‍♂️', '🎨', '🎵', '💻', '✅', '⭐', '❤️', '💡', '🏆', '🧠', '💰'];


// --- Main App Component ---
export default function App() {
  // State Hooks
  const [habits, setHabits] = useState(() => JSON.parse(localStorage.getItem('habits')) || []);
  const [tasks, setTasks] = useState(() => JSON.parse(localStorage.getItem('tasks')) || []);
  const [gold, setGold] = useState(() => parseInt(localStorage.getItem('gold'), 10) || 0);
  const [unlockedIcons, setUnlockedIcons] = useState(() => JSON.parse(localStorage.getItem('unlockedIcons')) || ['walker']);
  const [playerIcon, setPlayerIcon] = useState(() => localStorage.getItem('playerIcon') || '🚶‍♂️');
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [viewDate, setViewDate] = useState(new Date()); // State for the currently viewed date

  // Form State
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitIcon, setNewHabitIcon] = useState('💪');
  const [newHabitDays, setNewHabitDays] = useState([]);
  const [newTaskName, setNewTaskName] = useState('');

  // --- Data Persistence (LocalStorage) ---
  useEffect(() => { localStorage.setItem('habits', JSON.stringify(habits)); }, [habits]);
  useEffect(() => { localStorage.setItem('tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('gold', gold.toString()); }, [gold]);
  useEffect(() => { localStorage.setItem('unlockedIcons', JSON.stringify(unlockedIcons)); }, [unlockedIcons]);
  useEffect(() => { localStorage.setItem('playerIcon', playerIcon); }, [playerIcon]);

  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // --- Logic Functions ---
  const handleDayToggle = (dayIndex) => {
    setNewHabitDays(prevDays =>
      prevDays.includes(dayIndex)
        ? prevDays.filter(d => d !== dayIndex)
        : [...prevDays, dayIndex]
    );
  };

  const addHabit = (e) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    const daysToSchedule = newHabitDays.length > 0 ? newHabitDays : [0, 1, 2, 3, 4, 5, 6];
    const newHabit = {
      id: Date.now(),
      name: newHabitName.trim(),
      icon: newHabitIcon || '🎯',
      scheduled_days: daysToSchedule.sort((a, b) => a - b),
      completions: [],
    };
    setHabits([...habits, newHabit]);
    setNewHabitName('');
    setNewHabitIcon('💪');
    setNewHabitDays([]);
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!newTaskName.trim()) return;
    const newTask = { id: Date.now(), name: newTaskName.trim(), completionDate: null };
    setTasks([...tasks, newTask]);
    setNewTaskName('');
  };

  const toggleHabitCompletion = (habitId) => {
    const viewDateStr = getFormattedDate(viewDate);
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    const isCompleted = habit.completions.includes(viewDateStr);

    if (!isCompleted) {
      setGold(g => g + 10);
      setHabits(habits.map(h =>
        h.id === habitId ? { ...h, completions: [...h.completions, viewDateStr].sort() } : h
      ));
    } else {
      setHabits(habits.map(h =>
        h.id === habitId ? { ...h, completions: h.completions.filter(c => c !== viewDateStr) } : h
      ));
    }
  };
  
  const toggleTaskCompletion = (taskId) => {
    const viewDateStr = getFormattedDate(viewDate);
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const isCompleted = task.completionDate === viewDateStr;

    if (!isCompleted) {
      if (!task.completionDate) setGold(g => g + 10);
      setTasks(tasks.map(t =>
        t.id === taskId ? { ...t, completionDate: viewDateStr } : t
      ));
    } else {
      setTasks(tasks.map(t =>
        t.id === taskId ? { ...t, completionDate: null } : t
      ));
    }
  };

  const deleteHabit = (habitId) => setHabits(habits.filter(h => h.id !== habitId));
  const deleteTask = (taskId) => setTasks(tasks.filter(t => t.id !== taskId));

  const calculateStreak = (habit) => {
    const { completions, scheduled_days } = habit;
    if (completions.length === 0) return 0;
    const completionSet = new Set(completions);
    let currentStreak = 0;
    let checkDate = new Date();
    if (!completionSet.has(getFormattedDate(checkDate))) {
        checkDate.setDate(checkDate.getDate() - 1);
    }
    while (true) {
      const dayOfWeek = getDayOfWeek(checkDate);
      const dateStr = getFormattedDate(checkDate);
      if (scheduled_days.includes(dayOfWeek)) {
        if (completionSet.has(dateStr)) {
          currentStreak++;
        } else {
          break;
        }
      }
      checkDate.setDate(checkDate.getDate() - 1);
      if (completions.length > 0 && dateStr < completions[0] && !completionSet.has(dateStr)) {
          break;
      }
    }
    return currentStreak;
  };

  const dailyProgress = useMemo(() => {
    const viewDateStr = getFormattedDate(viewDate);
    const dayIndex = getDayOfWeek(viewDate);
    const habitsForDay = habits.filter(h => h.scheduled_days.includes(dayIndex));
    const totalItems = habitsForDay.length + tasks.length;
    
    const completedHabits = habitsForDay.filter(h => h.completions.includes(viewDateStr)).length;
    const completedTasks = tasks.filter(t => t.completionDate === viewDateStr).length;
    
    const totalCompleted = completedHabits + completedTasks;
    const progressPercentage = totalItems > 0 ? (totalCompleted / totalItems) * 100 : 0;
    
    return { totalItems, totalCompleted, progressPercentage };
  }, [habits, tasks, viewDate]);
  
  const overallStats = useMemo(() => {
    let longestStreak = { name: 'N/A', icon: '❓', streak: 0 };
    
    habits.forEach(habit => {
      const streak = calculateStreak(habit);
      if (streak > longestStreak.streak) {
        longestStreak = { name: habit.name, icon: habit.icon, streak: streak };
      }
    });

    const totalHabitCompletions = habits.reduce((sum, habit) => sum + habit.completions.length, 0);
    const totalTaskCompletions = tasks.filter(task => task.completionDate).length;
    const totalCompletions = totalHabitCompletions + totalTaskCompletions;

    return { longestStreak, totalCompletions };
  }, [habits, tasks]);

  const buyIcon = (item) => {
      if (gold >= item.price && !unlockedIcons.includes(item.id)) {
          setGold(g => g - item.price);
          setUnlockedIcons(prev => [...prev, item.id]);
          setPlayerIcon(item.icon);
      }
  };

  const selectIcon = (item) => {
      if (unlockedIcons.includes(item.id)) {
          setPlayerIcon(item.icon);
      }
  };

  const handleDateChange = (amount) => {
    setViewDate(currentDate => {
        const newDate = new Date(currentDate);
        newDate.setDate(newDate.getDate() + amount);
        return newDate;
    });
  };

  const formattedViewDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(viewDate);

  return (
    <div className="bg-slate-100 min-h-screen font-sans text-slate-800">
      <div className="container mx-auto p-4 md:p-8 max-w-4xl">
        <header className="text-center mb-6">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900">Habit Tracker</h1>
          <p className="text-slate-500 mt-2">Build habits and reach your goals.</p>
        </header>

        {/* Top Panel */}
        <div className="bg-white p-4 rounded-xl shadow-lg mb-6 flex justify-between items-center">
            <div className="flex items-center gap-2">
                <span className="text-2xl">💰</span>
                <span className="text-xl font-bold text-amber-500">{gold}</span>
            </div>
            <button onClick={() => setIsShopOpen(true)} className="bg-purple-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors shadow-md flex items-center gap-2">
                <span className="text-xl">🛍️</span> Shop
            </button>
        </div>
        
        {/* Date Navigation */}
        <div className="bg-white p-4 rounded-xl shadow-lg mb-6 flex justify-between items-center">
            <button onClick={() => handleDateChange(-1)} className="p-2 rounded-full hover:bg-slate-200 transition">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </button>
            <div className="text-center">
                <h2 className="font-bold text-lg">{isToday(viewDate) ? "Today" : formattedViewDate}</h2>
                {!isToday(viewDate) && <button onClick={() => setViewDate(new Date())} className="text-sm text-indigo-600 hover:underline">Back to Today</button>}
            </div>
            <button onClick={() => handleDateChange(1)} disabled={isToday(viewDate)} className="p-2 rounded-full hover:bg-slate-200 transition disabled:opacity-50 disabled:cursor-not-allowed">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
        </div>

        {/* My Stats Panel */}
        <div className="bg-white p-6 rounded-xl shadow-lg mb-6">
          <h2 className="text-xl font-semibold mb-4 text-slate-800">My Stats 📊</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-50 p-4 rounded-lg">
              <h3 className="font-semibold text-slate-500 text-sm">🏆 Longest Streak</h3>
              {overallStats.longestStreak.streak > 0 ? (
                <p className="text-lg font-bold text-slate-900 mt-1 truncate">
                  <span className="mr-2">{overallStats.longestStreak.icon}</span>
                  {overallStats.longestStreak.name} ({overallStats.longestStreak.streak} days)
                </p>
              ) : (
                <p className="text-lg text-slate-500 mt-1">No streaks yet.</p>
              )}
            </div>
            <div className="bg-slate-50 p-4 rounded-lg">
              <h3 className="font-semibold text-slate-500 text-sm">✅ Total Completions</h3>
              <p className="text-2xl font-bold text-slate-900 mt-1">{overallStats.totalCompletions}</p>
            </div>
          </div>
        </div>

        {/* Daily Progress Bar */}
        <div className="bg-white p-6 rounded-xl shadow-lg mb-10">
           <div className="flex justify-between items-center mb-2">
            <h2 className="text-xl font-semibold">Daily Progress</h2>
            <p className="font-semibold text-slate-600">{dailyProgress.totalCompleted} / {dailyProgress.totalItems}</p>
          </div>
          <div className="relative w-full h-4 bg-slate-200 rounded-full">
            <div className="h-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full transition-all duration-500 ease-out" style={{ width: `${dailyProgress.progressPercentage}%` }}></div>
            <div className="absolute top-1/2 -translate-y-1/2 text-2xl transition-all duration-500 ease-out" style={{ left: `clamp(12px, ${dailyProgress.progressPercentage}%, calc(100% - 12px))`, transform: 'translateX(-50%)' }}>
              {dailyProgress.progressPercentage < 100 ? playerIcon : '🏆'}
            </div>
            <div className="absolute top-1/2 right-0 -translate-y-1/2 text-2xl">
              {playerIcon === '🚀' ? '✨' : '🏁'}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className={`space-y-8 ${!isToday(viewDate) ? 'opacity-50' : ''}`}>
             <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-2xl font-semibold mb-4">Add New Habit</h2>
              <form onSubmit={addHabit} className="space-y-4">
                 <fieldset disabled={!isToday(viewDate)}>
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <button type="button" onClick={() => setIsEmojiPickerOpen(!isEmojiPickerOpen)} className="w-16 h-full text-center text-2xl p-2 border border-slate-300 rounded-lg hover:bg-slate-100 transition flex items-center justify-center"> {newHabitIcon} </button>
                        {isEmojiPickerOpen && (
                          <div className="absolute bottom-full mb-2 w-64 bg-white border rounded-lg shadow-lg p-2 grid grid-cols-6 gap-1 z-10">
                            {EMOJI_OPTIONS.map(emoji => ( <button type="button" key={emoji} onClick={() => { setNewHabitIcon(emoji); setIsEmojiPickerOpen(false); }} className="text-2xl rounded-lg hover:bg-slate-200 p-1 transition"> {emoji} </button> ))}
                          </div>
                        )}
                      </div>
                      <input type="text" value={newHabitName} onChange={(e) => setNewHabitName(e.target.value)} placeholder="e.g., Morning exercise" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition" />
                    </div>
                    <div>
                      <label className="block mb-2 font-medium text-slate-700">Repeat on:</label>
                      <div className="flex flex-wrap gap-2">
                        {dayLabels.map((label, index) => ( <button type="button" key={index} onClick={() => handleDayToggle(index)} className={`px-3 py-1.5 text-sm font-semibold rounded-full transition ${newHabitDays.includes(index) ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'}`}> {label} </button>))}
                      </div>
                       <p className="text-xs text-slate-400 mt-2">If no days are selected, it will be set for every day.</p>
                    </div>
                    <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors shadow-md disabled:bg-indigo-300" disabled={!newHabitName.trim()}> Add Habit </button>
                 </fieldset>
              </form>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-2xl font-semibold mb-4">Add One-Time Task</h2>
              <form onSubmit={addTask} className="flex gap-3">
                 <fieldset disabled={!isToday(viewDate)} className="flex gap-3 w-full">
                    <input type="text" value={newTaskName} onChange={(e) => setNewTaskName(e.target.value)} placeholder="e.g., Finish project report" className="flex-grow px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition" />
                    <button type="submit" className="bg-teal-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition-colors shadow-md disabled:bg-teal-300" disabled={!newTaskName.trim()}> Add </button>
                 </fieldset>
              </form>
            </div>
          </div>
          <div className="space-y-8">
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-2xl font-semibold mb-4">Your Habits</h2>
              <div className="space-y-4">
                {habits.filter(h => h.scheduled_days.includes(getDayOfWeek(viewDate))).length > 0 ? habits.filter(h => h.scheduled_days.includes(getDayOfWeek(viewDate))).map(habit => {
                  const isCompletedOnViewDate = habit.completions.includes(getFormattedDate(viewDate));
                  const streak = calculateStreak(habit);
                  return (
                    <div key={habit.id} className="p-4 border border-slate-200 rounded-lg flex items-center justify-between gap-4 transition hover:bg-slate-50">
                       <button onClick={() => toggleHabitCompletion(habit.id)} className={`w-12 h-12 flex-shrink-0 flex items-center justify-center rounded-full transition-colors text-2xl ${isCompletedOnViewDate ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}>
                         {habit.icon || '🎯'}
                       </button>
                       <div className="flex-grow">
                          <p className="font-semibold text-slate-800">{habit.name}</p>
                          {isToday(viewDate) && (
                            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                                {dayLabels.map((label, index) => (<span key={index} className={habit.scheduled_days.includes(index) ? 'font-bold text-indigo-600' : 'text-slate-400'}>{label}</span>))}
                            </div>
                          )}
                       </div>
                       <div className="text-center flex-shrink-0">
                         <div className="text-2xl font-bold text-orange-500">{streak}</div>
                         <div className="text-xs text-slate-500">day streak</div>
                       </div>
                        {isToday(viewDate) && <button onClick={() => deleteHabit(habit.id)} className="text-slate-400 hover:text-red-500 transition-colors"> <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg> </button>}
                    </div>
                  );
                }) : <p className="text-slate-500 text-center py-4">No habits scheduled for this day.</p>}
              </div>
            </div>
             <div className="bg-white p-6 rounded-xl shadow-lg">
              <h2 className="text-2xl font-semibold mb-4">Your Tasks</h2>
              <div className="space-y-2">
                 {tasks.length === 0 ? <p className="text-slate-500 text-center py-4">You haven't added any tasks yet.</p> : tasks.map(task => {
                    const isCompletedOnViewDate = task.completionDate === getFormattedDate(viewDate);
                    return (
                        <div key={task.id} className="flex items-center gap-3 group">
                           <button onClick={() => toggleTaskCompletion(task.id)} className={`w-5 h-5 border-2 rounded-full flex-shrink-0 transition ${isCompletedOnViewDate ? 'bg-teal-500 border-teal-500' : 'border-slate-300 group-hover:border-teal-500'}`}>
                                {isCompletedOnViewDate && <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                           </button>
                           <span className={`flex-grow ${task.completionDate ? 'line-through text-slate-400' : ''}`}>{task.name}</span>
                           {isToday(viewDate) && <button onClick={() => deleteTask(task.id)} className="text-slate-400 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all"> <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg> </button>}
                        </div>
                    )
                 })}
              </div>
            </div>
          </div>
        </main>
      </div>

      {isShopOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-3xl font-bold">🛍️ Shop</h2>
                        <button onClick={() => setIsShopOpen(false)} className="text-2xl text-slate-500 hover:text-slate-800">&times;</button>
                    </div>
                    <div className="space-y-3">
                        {SHOP_ITEMS.map(item => {
                            const isUnlocked = unlockedIcons.includes(item.id);
                            const isSelected = playerIcon === item.icon;
                            const canAfford = gold >= item.price;
                            
                            return (
                                <div key={item.id} className={`p-4 border rounded-xl flex items-center gap-4 transition ${isSelected ? 'border-purple-500 ring-2 ring-purple-300' : 'border-slate-200'}`}>
                                    <div className="text-4xl">{item.icon}</div>
                                    <div className="flex-grow">
                                        <h3 className="font-semibold text-lg">{item.name}</h3>
                                        <p className="text-sm text-slate-500">{item.description}</p>
                                    </div>
                                    {isUnlocked ? (
                                        <button className={`font-bold py-1.5 px-4 rounded-lg transition ${isSelected ? 'bg-purple-200 text-purple-800' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`} onClick={() => selectIcon(item)}>
                                            {isSelected ? 'Selected' : 'Select'}
                                        </button>
                                    ) : (
                                        <button disabled={!canAfford} className="bg-amber-500 text-white font-bold py-1.5 px-4 rounded-lg hover:bg-amber-600 disabled:bg-slate-300 disabled:cursor-not-allowed transition flex items-center gap-1" onClick={() => buyIcon(item)}>
                                            {item.price} 💰
                                        </button>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
      )}
    </div>
  );
}

