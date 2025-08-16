"use client";

import Image from "next/image";
import { useState } from "react";

interface Task {
  id: number;
  title: string;
  location: string;
  dueDate: string;
  image: string;
  summary?: string;
  description?: string;
  project?: string;
  address?: string;
  trade?: string;
  priority?: string;
  assignor?: string;
  assignee?: string;
  status?: string;
}

export default function Home() {
  const [selectedTaskIndex, setSelectedTaskIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);

  const tasks: Task[] = [
    {
      id: 1,
      title: "Toilet not flushing properly",
      location: "Unit 204B Master Bath",
      dueDate: "2025-01-18",
      image: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&h=300&fit=crop",
      summary: "Toilet not flushing properly in Unit 204B - water continuously running",
      description: "Tenant reports that the toilet in the master bathroom is not flushing completely and water keeps running after flush. Upon initial inspection, it appears the flapper valve is warped and not sealing properly. The chain may also need adjustment. Water level seems normal. This is affecting the tenant's daily routine and potentially wasting water. Need to replace flapper valve and adjust chain tension to restore proper function.",
      project: "180 Maiden Lane",
      address: "180 Maiden Lane\nNew York, NY 10012",
      trade: "Plumbing",
      priority: "High",
      assignor: "Sarah Martinez",
      assignee: "Mike Thompson",
      status: "In Progress"
    },
    {
      id: 2,
      title: "Kitchen sink leak repair",
      location: "Unit 105A Kitchen",
      dueDate: "2025-01-19",
      image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=300&fit=crop",
      summary: "Kitchen sink leak repair - water damage under cabinet",
      description: "Tenant reported water pooling under the kitchen sink. Upon inspection, found loose connection at the P-trap and worn out rubber gasket. Water has been dripping for several days causing minor water damage to the cabinet floor. Need to tighten connections and replace gasket to prevent further damage.",
      project: "180 Maiden Lane",
      address: "180 Maiden Lane\nNew York, NY 10012",
      trade: "Plumbing",
      priority: "Medium",
      assignor: "Sarah Martinez",
      assignee: "Mike Thompson",
      status: "Pending"
    },
    {
      id: 3,
      title: "Replace broken window screen",
      location: "Unit 312C Living Room",
      dueDate: "2025-01-20",
      image: "https://images.unsplash.com/photo-1448630360428-65456885c650?w=400&h=300&fit=crop",
      summary: "Replace broken window screen in living room",
      description: "Living room window screen has multiple tears and one corner is completely detached from the frame. This is allowing insects to enter the unit and compromising air quality. Need to measure the window frame and install a new screen with proper corner tension.",
      project: "180 Maiden Lane",
      address: "180 Maiden Lane\nNew York, NY 10012",
      trade: "General Maintenance",
      priority: "Low",
      assignor: "Sarah Martinez",
      assignee: "Carlos Rivera",
      status: "Scheduled"
    },
    {
      id: 4,
      title: "AC unit not cooling",
      location: "Unit 208D Bedroom",
      dueDate: "2025-01-21",
      image: "https://images.unsplash.com/photo-1604709177225-055f99402ea3?w=400&h=300&fit=crop",
      summary: "AC unit not cooling effectively in bedroom",
      description: "Tenant reports that the bedroom AC unit is running but not cooling the room adequately. Air is blowing but feels warm. Likely needs refrigerant check, filter replacement, or there could be a blocked condenser. Unit is 3 years old and under warranty.",
      project: "180 Maiden Lane",
      address: "180 Maiden Lane\nNew York, NY 10012",
      trade: "HVAC",
      priority: "High",
      assignor: "Sarah Martinez",
      assignee: "Alex Johnson",
      status: "In Progress"
    },
    {
      id: 5,
      title: "Repair garage door opener",
      location: "Unit 415B Garage",
      dueDate: "2025-01-22",
      image: "https://images.unsplash.com/photo-1448630360428-65456885c650?w=400&h=300&fit=crop",
      summary: "Garage door opener malfunction - remote not working",
      description: "Garage door opener responds intermittently to remote control. Sometimes requires multiple button presses. Motor sounds normal when operating. Likely issue with remote signal receiver or battery in remote needs replacement. May need to reprogram remote.",
      project: "180 Maiden Lane",
      address: "180 Maiden Lane\nNew York, NY 10012",
      trade: "Electrical",
      priority: "Medium",
      assignor: "Sarah Martinez",
      assignee: "David Kim",
      status: "Scheduled"
    },
    {
      id: 6,
      title: "Fix water heater temperature",
      location: "Unit 107A Utility Room",
      dueDate: "2025-01-23",
      image: "https://images.unsplash.com/photo-1565538420870-da08ff96a207?w=400&h=300&fit=crop",
      summary: "Water heater not maintaining proper temperature",
      description: "Tenant reports inconsistent hot water temperature. Water heater seems to work intermittently. Sometimes hot water runs out quickly, other times water doesn't get hot enough. May need thermostat adjustment or heating element replacement.",
      project: "180 Maiden Lane",
      address: "180 Maiden Lane\nNew York, NY 10012",
      trade: "Plumbing",
      priority: "Medium",
      assignor: "Sarah Martinez",
      assignee: "Mike Thompson",
      status: "Pending"
    },
    {
      id: 7,
      title: "Patch drywall hole",
      location: "Unit 203C Hallway",
      dueDate: "2025-01-24",
      image: "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?w=400&h=300&fit=crop",
      summary: "Large hole in hallway drywall needs patching",
      description: "Accidental damage to hallway wall resulted in a hole approximately 6 inches in diameter. Hole goes through to the other side of the wall. Need to patch with mesh, apply joint compound, sand smooth, and repaint to match existing wall color.",
      project: "180 Maiden Lane",
      address: "180 Maiden Lane\nNew York, NY 10012",
      trade: "General Maintenance",
      priority: "Medium",
      assignor: "Sarah Martinez",
      assignee: "Carlos Rivera",
      status: "Scheduled"
    },
    {
      id: 8,
      title: "Replace broken doorbell",
      location: "Unit 306B Front Door",
      dueDate: "2025-01-25",
      image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop",
      summary: "Doorbell button replacement needed",
      description: "Front door doorbell button is stuck in pressed position and continuously rings. Button appears to be damaged from weather exposure. Need to replace the doorbell button and check wiring connections to ensure proper functionality.",
      project: "180 Maiden Lane",
      address: "180 Maiden Lane\nNew York, NY 10012",
      trade: "Electrical",
      priority: "Medium",
      assignor: "Sarah Martinez",
      assignee: "David Kim",
      status: "Pending"
    },
    {
      id: 9,
      title: "Fix bedroom door hinge",
      location: "Unit 410D Guest Room",
      dueDate: "2025-01-26",
      image: "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=400&h=300&fit=crop",
      summary: "Guest room door hinge is loose and squeaking",
      description: "Guest room door hinge has become loose causing the door to sag and squeak loudly when opened or closed. Door doesn't close properly and rubs against the frame. Need to tighten hinge screws and possibly replace with longer screws for better hold.",
      project: "180 Maiden Lane",
      address: "180 Maiden Lane\nNew York, NY 10012",
      trade: "General Maintenance",
      priority: "Low",
      assignor: "Sarah Martinez",
      assignee: "Carlos Rivera",
      status: "Pending"
    },
    {
      id: 10,
      title: "Unclog bathroom drain",
      location: "Unit 502A Guest Bath",
      dueDate: "2025-01-27",
      image: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=400&h=300&fit=crop",
      summary: "Guest bathroom drain completely blocked",
      description: "Guest bathroom sink drain is completely clogged and water is not draining at all. Tenant reports slow drainage for the past week that has now stopped completely. Likely hair and soap buildup. May need to snake the drain or remove P-trap for cleaning.",
      project: "180 Maiden Lane",
      address: "180 Maiden Lane\nNew York, NY 10012",
      trade: "Plumbing",
      priority: "High",
      assignor: "Sarah Martinez",
      assignee: "Mike Thompson",
      status: "Urgent"
    }
  ];

  const selectedTask = tasks[selectedTaskIndex];
  const nextTaskIndex = (selectedTaskIndex + 1) % tasks.length;
  const prevTaskIndex = (selectedTaskIndex - 1 + tasks.length) % tasks.length;
  const nextTask = tasks[nextTaskIndex];
  const prevTask = tasks[prevTaskIndex];

  const handleTaskChange = (newIndex: number) => {
    if (newIndex !== selectedTaskIndex) {
      setSelectedTaskIndex(newIndex);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const startX = e.touches[0].clientX;
    setIsDragging(true);
    setDragOffset(0);
    e.currentTarget.dataset.startX = startX.toString();
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const startX = parseFloat(e.currentTarget.dataset.startX || '0');
    const currentX = e.touches[0].clientX;
    const offset = currentX - startX;
    setDragOffset(offset);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = parseFloat(e.currentTarget.dataset.startX || '0');
    const endX = e.changedTouches[0].clientX;
    const diffX = startX - endX;

    setIsDragging(false);

    if (Math.abs(diffX) > 100) {
      // Start transition animation
      setIsTransitioning(true);

      // Animate to complete the swipe
      const targetOffset = diffX > 0 ?
        -(typeof window !== 'undefined' ? window.innerWidth : 375) :
        (typeof window !== 'undefined' ? window.innerWidth : 375);

      setDragOffset(targetOffset);

      // After animation completes, change task and reset
      setTimeout(() => {
        if (diffX > 0) {
          handleTaskChange(nextTaskIndex);
        } else {
          handleTaskChange(prevTaskIndex);
        }
        setDragOffset(0);
        setIsTransitioning(false);
      }, 300); // Match the transition duration
    } else {
      // Snap back to original position if swipe wasn't far enough
      setIsTransitioning(true);
      setDragOffset(0);
      setTimeout(() => {
        setIsTransitioning(false);
      }, 300);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white pb-20" suppressHydrationWarning>
      {/* Header with Task List */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-gray-900/95 backdrop-blur border-b border-gray-800">
        <div
          className="flex overflow-x-auto py-2 px-4 gap-6 scrollbar-hide"
          style={{
            scrollBehavior: 'smooth'
          }}
          ref={(el) => {
            if (el) {
              const selectedButton = el.children[selectedTaskIndex] as HTMLElement;
              if (selectedButton) {
                selectedButton.scrollIntoView({
                  behavior: 'smooth',
                  block: 'nearest',
                  inline: 'center'
                });
              }
            }
          }}
        >
          {tasks.map((task, index) => (
            <button
              key={task.id}
              onClick={() => handleTaskChange(index)}
              className={`whitespace-nowrap text-sm font-medium transition-all duration-300 ${
                index === selectedTaskIndex
                  ? 'text-orange-400 font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {task.title}
            </button>
          ))}
        </div>
      </header>

      {/* Task Detail Overlays Container */}
      <div
        className="fixed inset-0 z-30 overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Previous Task (Right side, shows when dragging right) */}
        {dragOffset > 0 && (
          <div
            className={`absolute inset-0 overflow-y-auto ${
              isTransitioning ? 'transition-transform duration-300 ease-out' : ''
            }`}
            style={{
              transform: `translateX(${dragOffset - (typeof window !== 'undefined' ? window.innerWidth : 375)}px)`,
              opacity: 1
            }}
          >
            {/* Background Image with Blur */}
            <div
              className="absolute top-0 left-0 right-0"
              style={{
                backgroundImage: `url(${prevTask.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundAttachment: 'local',
                filter: 'blur(20px)',
                transform: 'scale(1.1)',
                height: '100%',
                minHeight: '100vh'
              }}
            />
            {/* Dark Overlay */}
            <div className="absolute top-0 left-0 right-0 backdrop-blur-xl bg-black/70" style={{ height: '100%', minHeight: '100vh' }} />
            <div className="relative min-h-screen pb-24 p-6 pt-16 text-white">
              <div className="flex items-center justify-between mb-6 mt-8">
                <h2 className="text-xl font-bold flex-1 mr-4 line-clamp-1">{prevTask.title}</h2>
                {prevTask.priority && (
                  <span className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${
                    prevTask.priority === 'High' ? 'bg-orange-500' :
                    prevTask.priority === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'
                  }`}>
                    {prevTask.priority}
                  </span>
                )}
              </div>

              {/* Assignor and Assignee */}
              <div className="flex items-center gap-2 mb-6">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full overflow-hidden">
                    <Image
                      src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face"
                      alt="Sarah Martinez"
                      width={40}
                      height={40}
                      className="object-cover"
                    />
                  </div>
                  <span className="ml-2">{prevTask.assignor || 'Sarah Martinez'}</span>
                </div>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full overflow-hidden">
                    <Image
                      src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
                      alt="Mike Thompson"
                      width={40}
                      height={40}
                      className="object-cover"
                    />
                  </div>
                  <span className="ml-2">{prevTask.assignee || 'Mike Thompson'}</span>
                </div>
              </div>

              {/* Summary */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-2">Summary</h3>
                <p className="text-gray-200">
                  {prevTask.summary || `${prevTask.title} at ${prevTask.location}`}
                </p>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-2">Description</h3>
                <p className="text-gray-200 leading-relaxed">
                  {prevTask.description || 'No detailed description available.'}
                </p>
              </div>

              {/* Location */}
              <div className="mb-4">
                <h3 className="text-xl font-semibold mb-2">Location</h3>
                <p className="text-gray-200">{prevTask.location}</p>
              </div>

              {/* Due Date */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-2">Due</h3>
                <p className="text-gray-200">
                  {new Date(prevTask.dueDate).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Current Task */}
        <div
          className={`absolute inset-0 overflow-y-auto ${
            isTransitioning ? 'transition-transform duration-300 ease-out' : ''
          }`}
          style={{
            transform: `translateX(${dragOffset}px)`,
            opacity: 1
          }}
        >
          {/* Background Image with Blur */}
          <div className="fixed inset-0">
            <Image
              src={selectedTask.image}
              alt=""
              fill
              className="object-cover"
            />
            <div
              className="absolute inset-0 backdrop-blur-xl bg-black/70"
              style={{ height: contentHeight > 0 ? `${contentHeight}px` : '100vh' }}
            />
          </div>

          {/* Content */}
          <div
            className="relative min-h-screen pb-24 p-6 pt-16 text-white"
            ref={(el) => {
              if (el) {
                const height = el.scrollHeight;
                if (height !== contentHeight) {
                  setContentHeight(height);
                }
              }
            }}
          >
            {/* Title and Priority */}
            <div className="flex items-center justify-between mb-6 mt-8">
              <h2 className="text-xl font-bold flex-1 mr-4 line-clamp-1">{selectedTask.title}</h2>
              {selectedTask.priority && (
                <span className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${
                  selectedTask.priority === 'High' ? 'bg-orange-500' :
                  selectedTask.priority === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'
                }`}>
                  {selectedTask.priority}
                </span>
              )}
            </div>

            {/* Assignor and Assignee */}
            <div className="flex items-center gap-2 mb-6">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full overflow-hidden">
                  <Image
                    src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face"
                    alt="Sarah Martinez"
                    width={40}
                    height={40}
                    className="object-cover"
                  />
                </div>
                <span className="ml-2">{selectedTask.assignor || 'Sarah Martinez'}</span>
              </div>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full overflow-hidden">
                  <Image
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
                    alt="Mike Thompson"
                    width={40}
                    height={40}
                    className="object-cover"
                  />
                </div>
                <span className="ml-2">{selectedTask.assignee || 'Mike Thompson'}</span>
              </div>
            </div>

            {/* Summary */}
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-2">Summary</h3>
              <p className="text-gray-200">
                {selectedTask.summary || `${selectedTask.title} at ${selectedTask.location}`}
              </p>
            </div>

            {/* Description */}
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-2">Description</h3>
              <p className="text-gray-200 leading-relaxed">
                {selectedTask.description || 'No detailed description available.'}
              </p>
            </div>

            {/* Location */}
            <div className="mb-4">
              <h3 className="text-xl font-semibold mb-2">Location</h3>
              <p className="text-gray-200">{selectedTask.location}</p>
            </div>

            {/* Project */}
            {selectedTask.project && (
              <div className="mb-4">
                <h3 className="text-xl font-semibold mb-2">Project</h3>
                <p className="text-gray-200">{selectedTask.project}</p>
              </div>
            )}

            {/* Address */}
            {selectedTask.address && (
              <div className="mb-4">
                <h3 className="text-xl font-semibold mb-2">Address</h3>
                <p className="text-gray-200 whitespace-pre-line">{selectedTask.address}</p>
              </div>
            )}

            {/* Trade */}
            {selectedTask.trade && (
              <div className="mb-4">
                <h3 className="text-xl font-semibold mb-2">Trade</h3>
                <p className="text-gray-200">{selectedTask.trade}</p>
              </div>
            )}

            {/* Due Date */}
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-2">Due</h3>
              <p className="text-gray-200">
                {new Date(selectedTask.dueDate).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
            </div>

            {/* Image Thumbnails */}
            <div className="flex gap-3 mb-8">
              <div className="relative w-24 h-24 rounded-lg overflow-hidden">
                <Image
                  src={selectedTask.image}
                  alt="Task image 1"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
              </div>
              <div className="relative w-24 h-24 rounded-lg overflow-hidden">
                <Image
                  src={selectedTask.image}
                  alt="Task image 2"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Floating Action Buttons */}
            <div className="fixed bottom-24 right-4 flex flex-col gap-4">
              <div className="flex flex-col items-center">
                <button className="w-14 h-14 rounded-full bg-white/10 backdrop-blur hover:bg-white/20 transition-colors flex items-center justify-center">
                  <span className="text-xl font-bold">4</span>
                </button>
                <span className="text-xs mt-1 text-center">Activity</span>
              </div>
              <div className="flex flex-col items-center">
                <button className="w-14 h-14 rounded-full bg-white/10 backdrop-blur hover:bg-white/20 transition-colors flex items-center justify-center">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m9.032 4.026a9.001 9.001 0 01-7.432 0m9.032-4.026A9.001 9.001 0 0112 3c-4.474 0-8.268 3.12-9.032 7.326m0 0A9.001 9.001 0 0012 21c4.474 0 8.268-3.12 9.032-7.326" />
                  </svg>
                </button>
                <span className="text-xs mt-1 text-center">Share</span>
              </div>
              <div className="flex flex-col items-center">
                <button className="w-14 h-14 rounded-full bg-orange-500 hover:bg-orange-600 transition-colors flex items-center justify-center">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
                <span className="text-xs mt-1 text-center text-orange-300">{selectedTask.status || 'In Progress'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Next Task (Left side, shows when dragging left) */}
        {dragOffset < 0 && (
          <div
            className={`absolute inset-0 overflow-y-auto ${
              isTransitioning ? 'transition-transform duration-300 ease-out' : ''
            }`}
            style={{
              transform: `translateX(${dragOffset + (typeof window !== 'undefined' ? window.innerWidth : 375)}px)`,
              opacity: 1
            }}
          >
            {/* Background Image with Blur */}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `url(${nextTask.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundAttachment: 'local',
                filter: 'blur(20px)',
                transform: 'scale(1.1)',
                minHeight: '100%'
              }}
            />
            {/* Dark Overlay */}
            <div className="absolute inset-0 backdrop-blur-xl bg-black/70" style={{ minHeight: '100%' }} />
            <div className="relative min-h-screen pb-24 p-6 pt-16 text-white">
              <div className="flex items-center justify-between mb-6 mt-8">
                <h2 className="text-xl font-bold flex-1 mr-4 line-clamp-1">{nextTask.title}</h2>
                {nextTask.priority && (
                  <span className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${
                    nextTask.priority === 'High' ? 'bg-orange-500' :
                    nextTask.priority === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'
                  }`}>
                    {nextTask.priority}
                  </span>
                )}
              </div>

              {/* Assignor and Assignee */}
              <div className="flex items-center gap-2 mb-6">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full overflow-hidden">
                    <Image
                      src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face"
                      alt="Sarah Martinez"
                      width={40}
                      height={40}
                      className="object-cover"
                    />
                  </div>
                  <span className="ml-2">{nextTask.assignor || 'Sarah Martinez'}</span>
                </div>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full overflow-hidden">
                    <Image
                      src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
                      alt="Mike Thompson"
                      width={40}
                      height={40}
                      className="object-cover"
                    />
                  </div>
                  <span className="ml-2">{nextTask.assignee || 'Mike Thompson'}</span>
                </div>
              </div>

              {/* Summary */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-2">Summary</h3>
                <p className="text-gray-200">
                  {nextTask.summary || `${nextTask.title} at ${nextTask.location}`}
                </p>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-2">Description</h3>
                <p className="text-gray-200 leading-relaxed">
                  {nextTask.description || 'No detailed description available.'}
                </p>
              </div>

              {/* Location */}
              <div className="mb-4">
                <h3 className="text-xl font-semibold mb-2">Location</h3>
                <p className="text-gray-200">{nextTask.location}</p>
              </div>

              {/* Due Date */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-2">Due</h3>
                <p className="text-gray-200">
                  {new Date(nextTask.dueDate).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 z-50">
        <div className="flex justify-around items-center h-16">
          {/* Home */}
          <button className="flex flex-col items-center justify-center flex-1 py-2 text-gray-400 hover:text-white transition-colors">
            <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="text-xs">Home</span>
          </button>

          {/* Projects */}
          <button className="flex flex-col items-center justify-center flex-1 py-2 text-gray-400 hover:text-white transition-colors">
            <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <span className="text-xs">Projects</span>
          </button>

          {/* Add Button */}
          <a href="/generate-task" className="flex items-center justify-center flex-1 py-2">
            <div className="bg-white text-gray-900 w-12 h-12 rounded-lg flex items-center justify-center hover:bg-gray-200 transition-colors">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
              </svg>
            </div>
          </a>

          {/* Feed */}
          <button className="flex flex-col items-center justify-center flex-1 py-2 text-gray-400 hover:text-white transition-colors">
            <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
            <span className="text-xs">Feed</span>
          </button>

          {/* Profile */}
          <button className="flex flex-col items-center justify-center flex-1 py-2 text-gray-400 hover:text-white transition-colors">
            <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
}