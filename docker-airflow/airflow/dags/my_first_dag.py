# resources
# https://www.youtube.com/watch?v=IH1-0hwFZRQ

from airflow import DAG
from airflow.operators.python import PythonOperator, BranchPythonOperator
from datetime import datetime
from random import randint
from airflow.operators.bash import BashOperator

def _training_model():
	return randint(1, 10)

# fetch accuracies from the task instance object in the database
def _choose_best_model(ti):
	accuracies = ti.xcom_pull(task_ids=[
		'training_model_A',
		'training_model_B',
		'training_model_C'
	])
	best_accuracy = max (accuracies)
	if (best_accuracy > 8):
		return 'accurate'
	return 'inaccurate'

# will be triggered on jan 2 2024 at midnight, i.e. start date + 1 day (daily)
with DAG("my_first_dag", start_date=datetime(2024, 1, 1),
	schedule_interval="@daily",
	catchup=False) as dag:

	training_model_A = PythonOperator(
		task_id = "training_model_A",
		python_callable = _training_model
	)

	training_model_B = PythonOperator(
		task_id = "training_model_B",
		python_callable = _training_model
	)

	training_model_C = PythonOperator(
		task_id = "training_model_C",
		python_callable = _training_model
	)

	choose_best_model = BranchPythonOperator(
		task_id = "choose_best_model",
		python_callable = _choose_best_model
	)

	accurate = BashOperator(
		task_id = "accurate",
		bash_command = "echo 'accurate'"
	)

	inaccurate = BashOperator(
		task_id = "inaccurate",
		bash_command = "echo 'inaccurate'"
	)

	[training_model_A, training_model_B, training_model_C] >> choose_best_model >> [accurate, inaccurate]