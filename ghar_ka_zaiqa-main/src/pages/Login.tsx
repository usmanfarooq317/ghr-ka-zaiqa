import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import UserTabSwitcher from "@/components/UserTabSwitcher";
import LoginForm from "@/components/LoginForm";
import { Button } from "@/components/ui/button";
import ChefRegistrationForm from "@/components/ChefRegistrationForm";
import CustomerRegistrationForm from "@/components/CustomerRegistrationForm";

type UserType = "customer" | "chef" | "admin";
type FormType = "login" | "chefRegistration" | "customerRegistration";

const Login = () => {
  const [activeTab, setActiveTab] = useState<UserType>("customer");
  const [formType, setFormType] = useState<FormType>("login");

  // Function to render the appropriate form based on formType state
  const renderForm = () => {
    switch (formType) {
      case "chefRegistration":
        return (
          <ChefRegistrationForm onBackToLogin={() => setFormType("login")} />
        );
      case "customerRegistration":
        return (
          <CustomerRegistrationForm
            onBackToLogin={() => setFormType("login")}
          />
        );
      default:
        return (
          <>
            <UserTabSwitcher
              activeTab={activeTab}
              setActiveTab={setActiveTab}
            />
            <LoginForm userType={activeTab} />

            <div className="pt-4 flex flex-col space-y-4">
              <div className="text-center text-sm text-gray-500 my-2">
                Or continue with
              </div>
              <div className="flex justify-center space-x-4">
                <Button
                  variant="outline"
                  onClick={() => setFormType("chefRegistration")}
                  className="w-full border-brand-500 text-brand-500 hover:bg-brand-500 hover:text-white transition-colors"
                >
                  Register as a Chef
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setFormType("customerRegistration")}
                  className="w-full border-brand-500 text-brand-500 hover:bg-brand-500 hover:text-white transition-colors"
                >
                  Customer Sign Up
                </Button>
              </div>
            </div>
          </>
        );
    }
  };

  // Get the title based on the current form type
  const getFormTitle = () => {
    switch (formType) {
      case "chefRegistration":
        return "Chef Registration Form";
      case "customerRegistration":
        return "Customer Registration";
      default:
        return "Login to Your Dashboard";
    }
  };

  return (
    <div className="flex flex-col-reverse md:flex-row min-h-screen">
      {/* Left Banner */}
      <div className="w-full md:w-1/2 bg-[#6B3FA0] flex flex-col items-center justify-center relative overflow-hidden min-h-[300px] md:min-h-screen">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-80"
          style={{
            backgroundImage:
              // "url(https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?q=80)",
              "url(https://images.unsplash.com/photo-1697276063790-a68a966b12f7?q=80)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        ></div>
        <div className="absolute inset-0 bg-brand-500 opacity-50"></div>
      </div>

      {/* Right Login/Registration Panel */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 md:p-10 bg-white">
        <Card className="w-full max-w-md p-8 shadow-lg rounded-xl bg-white border-none">
          <div className="space-y-6">
            <h1 className="text-2xl md:text-3xl font-bold text-center">
              {getFormTitle()}
            </h1>

            {renderForm()}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Login;
