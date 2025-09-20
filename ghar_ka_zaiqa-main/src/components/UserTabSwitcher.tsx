import React from "react";

type UserType = "customer" | "chef" | "admin";

interface UserTabSwitcherProps {
  activeTab: UserType;
  setActiveTab: (tab: UserType) => void;
}

const UserTabSwitcher: React.FC<UserTabSwitcherProps> = ({
  activeTab,
  setActiveTab,
}) => {
  const tabs: UserType[] = ["customer", "chef"];

  return (
    <div className="flex rounded-full p-1 bg-gray-100">
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => setActiveTab(tab)}
          className={`flex-1 py-2 px-4 text-sm font-medium rounded-full transition-colors capitalize
            ${
              activeTab === tab
                ? "bg-[#f56116] text-white"
                : "bg-transparent text-gray-700 hover:text-gray-900"
            }`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
};

export default UserTabSwitcher;
