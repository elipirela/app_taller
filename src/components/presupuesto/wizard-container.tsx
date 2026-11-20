"use client";

import React, { useState } from "react";
import { WizardStepper } from "./wizard-stepper";
import { VehicleStep } from "./vehicle-step";
import { ServiceStep } from "./service-step";
import { QuoteStep } from "./quote-step";
import { AppointmentStep } from "./appointment-step";
import { SuccessStep } from "./success-step";
import type { VehicleData, SelectedServiceData } from "@/lib/types";

export function WizardContainer() {
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Wizard state
  const [vehicle, setVehicle] = useState<VehicleData>({
    brand: "",
    model: "",
    year: 2020,
    plate: "",
  });

  const [service, setService] = useState<SelectedServiceData | null>(null);
  const [symptomDescription, setSymptomDescription] = useState<string>("");

  // Booking success result
  const [successData, setSuccessData] = useState<{
    trackingId: string;
    summary: {
      vehicle: string;
      service: string;
      priceMin: number;
      priceMax: number;
      date: string;
      time: string;
      clientName: string;
      clientPhone: string;
    };
  } | null>(null);

  // Step 1 -> Step 2
  const handleVehicleNext = (data: VehicleData) => {
    setVehicle(data);
    setCurrentStep(2);
  };

  // Step 2 -> Step 3
  const handleServiceNext = (
    selected: SelectedServiceData,
    symptomDesc?: string
  ) => {
    setService(selected);
    if (symptomDesc) {
      setSymptomDescription(symptomDesc);
    }
    setCurrentStep(3);
  };

  // Step 3 -> Step 4
  const handleQuoteNext = () => {
    setCurrentStep(4);
  };

  // Step 4 -> Step 5
  const handleBookSuccess = (res: {
    trackingId: string;
    summary: {
      vehicle: string;
      service: string;
      priceMin: number;
      priceMax: number;
      date: string;
      time: string;
      clientName: string;
      clientPhone: string;
    };
  }) => {
    setSuccessData(res);
    setCurrentStep(5);
  };

  // Reset
  const handleReset = () => {
    setVehicle({ brand: "", model: "", year: 2020, plate: "" });
    setService(null);
    setSymptomDescription("");
    setSuccessData(null);
    setCurrentStep(1);
  };

  return (
    <div className="w-full space-y-6">
      <WizardStepper currentStep={currentStep} />

      <div className="transition-all duration-300">
        {currentStep === 1 && (
          <VehicleStep initialData={vehicle} onNext={handleVehicleNext} />
        )}

        {currentStep === 2 && (
          <ServiceStep
            vehicle={vehicle}
            initialService={service}
            onNext={handleServiceNext}
            onBack={() => setCurrentStep(1)}
          />
        )}

        {currentStep === 3 && service && (
          <QuoteStep
            vehicle={vehicle}
            service={service}
            symptomDesc={symptomDescription}
            onNext={handleQuoteNext}
            onBack={() => setCurrentStep(2)}
          />
        )}

        {currentStep === 4 && service && (
          <AppointmentStep
            vehicle={vehicle}
            service={service}
            symptomDesc={symptomDescription}
            onBookSuccess={handleBookSuccess}
            onBack={() => setCurrentStep(3)}
          />
        )}

        {currentStep === 5 && successData && (
          <SuccessStep
            trackingId={successData.trackingId}
            summary={successData.summary}
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  );
}
