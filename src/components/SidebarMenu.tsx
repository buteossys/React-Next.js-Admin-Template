'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MenuItem } from '../data/menuData'; 

interface SidebarMenuProps {
  items: MenuItem[];
}

const SingleMenuItem: React.FC<{ item: MenuItem }> = ({ item }) => {
  const hasChildren = item.children && item.children.length > 0;
  const pathname = usePathname();
  
  // Check if any child is active
  const hasActiveChild = hasChildren && item.children!.some(child => 
    pathname === item.path + child.path || pathname.startsWith(item.path + child.path + '/')
  );
  
  // Highlight the link if the current path matches or starts with the menu item's path
  const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
  
  // Persist open state: open if any child is active, or use state for manual toggles
  const [isManuallyOpen, setIsManuallyOpen] = useState(false);
  const isOpen = hasActiveChild || isManuallyOpen;

  const handleLabelClick = (e: React.MouseEvent) => {
    // Label click always navigates to the parent page
    if (hasChildren) {
      // Still allow navigation to parent page, but don't toggle dropdown
    }
  };

  const handleArrowClick = (e: React.MouseEvent) => {
    // Arrow click only toggles dropdown, doesn't navigate
    e.preventDefault();
    e.stopPropagation();
    if (hasChildren) {
      setIsManuallyOpen(!isManuallyOpen);
    }
  };

  const linkClass = isActive 
    ? "flex-grow text-yellow-300 no-underline p-1 font-semibold" 
    : "flex-grow text-white no-underline p-1";

  return (
    <li className="p-1">
      <div 
        className={`flex items-center rounded transition-colors ${isActive ? 'bg-gray-700' : 'hover:bg-gray-700'}`}
      >
        {/* Dropdown arrow - separate click handler */}
        {hasChildren && (
          <button
            onClick={handleArrowClick}
            className="text-white hover:text-yellow-300 p-1 mr-1 flex-shrink-0 cursor-pointer focus:outline-none"
            aria-label={isOpen ? "Collapse menu" : "Expand menu"}
          >
            <span>{isOpen ? '▼' : '▶'}</span>
          </button>
        )}
        {!hasChildren && (
          <span className="p-1 mr-1 flex-shrink-0">•</span>
        )}
        
        {/* Label link - navigates to page */}
        <Link 
          href={item.path} 
          className={linkClass}
          onClick={handleLabelClick}
        >
          {item.label}
        </Link>
      </div>
      
      {hasChildren && isOpen && (
        <ul className="ml-4 list-none p-0 border-l border-gray-600 mt-1">
          {item.children!.map(child => (
            <SingleMenuItem key={child.id} item={child} />
          ))}
        </ul>
      )}
    </li>
  );
};

const SidebarMenu: React.FC<SidebarMenuProps> = ({ items }) => {
  return (
    <nav className="h-full overflow-y-auto bg-gray-800 p-4 text-sm text-white shadow-xl">
      <h2 className="text-lg font-bold mb-4 border-b border-gray-700 pb-2">Admin Console</h2>
      <ul className="list-none p-0">
        {items.map(item => (
          <SingleMenuItem key={item.id} item={item} />
        ))}
      </ul>
    </nav>
  );
};

export default SidebarMenu;

