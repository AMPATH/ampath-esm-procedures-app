import React from 'react';
import { Button } from '@carbon/react';
import { useTranslation } from 'react-i18next';
import { AddIcon, launchWorkspace2 } from '@openmrs/esm-framework';
import type { Order } from '../types';
import styles from './actions.scss';

interface AddProcedureRequestResultsActionProps {
  order: Order;
}

const AddProcedureRequestResultsAction: React.FC<AddProcedureRequestResultsActionProps> = ({ order }) => {
  const { t } = useTranslation();

  const launchProcedureResultsWorkspace = () =>
    launchWorkspace2('ampath-procedure-results-workspace', {
      order,
      patient: order.patient,
      formContext: 'creating',
    });

  return (
    <Button
      className={styles.actionButton}
      kind="primary"
      renderIcon={() => <AddIcon className={styles.actionButtonIcon} />}
      iconDescription={t('addProcedureResult', 'Add procedure results')}
      onClick={launchProcedureResultsWorkspace}
      size="sm"
    >
      {t('addProcedureResult', 'Add procedure results')}
    </Button>
  );
};

export default AddProcedureRequestResultsAction;
