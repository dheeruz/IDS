from abc import ABC, abstractmethod
import pandas as pd
from typing import List, Dict

class BaseModel(ABC):
    def __init__(self, name: str):
        self.name = name

    @abstractmethod
    def predict(self, traffic_df: pd.DataFrame) -> List[Dict]:
        """
        Takes a DataFrame of traffic data and returns a list of predictions.
        Each prediction dict should have 'probability' and 'label'.
        """
        pass
