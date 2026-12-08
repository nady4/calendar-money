import { useEffect } from "react";
import { CategoryType } from "../types.d";

interface useValidateTransactionProps {
  amount: number;
  description: string;
  category: CategoryType | null;
  setDisableSubmitButton: React.Dispatch<React.SetStateAction<boolean>>;
}

const useValidateTransaction = ({
  amount,
  description,
  category,
  setDisableSubmitButton,
}: useValidateTransactionProps) => {
  useEffect(() => {
    const isCategoryValid = category !== null;
    const isAmountValid = amount > 0;
    const isDescriptionValid = description.trim().length > 0;

    setDisableSubmitButton(
      !(isCategoryValid && isAmountValid && isDescriptionValid)
    );
  }, [amount, description, category, setDisableSubmitButton]);
};

export default useValidateTransaction;
