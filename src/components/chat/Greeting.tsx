import React from 'react';

interface GreetingProps {
  name: string;
}

const getGreeting = (name: string) => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return { text: `Good Morning, ${name}`, emoji: '☀️' };
  if (hour >= 12 && hour < 17) return { text: `Good Afternoon, ${name}`, emoji: '🌤️' };
  if (hour >= 17 && hour < 22) return { text: `Good Evening, ${name}`, emoji: '🌙' };
  return { text: `Working late, ${name}?`, emoji: '🌌' };
};

const Greeting = ({ name }: GreetingProps) => {
  const { text, emoji } = getGreeting(name);

  return (
    <div className="animate-greeting-in text-center py-12">
      <p className="text-4xl mb-3">{emoji}</p>
      <h2 className="text-2xl font-semibold gradient-text">{text}</h2>
      <p className="text-muted-foreground text-sm mt-2">Upload a PDF and ask anything about it.</p>
    </div>
  );
};

export default Greeting;
