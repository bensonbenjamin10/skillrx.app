import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { color } from '@skillrx/tokens';
import { useSession } from '../../session/context';
import { MenuRow } from '../../today/MenuRow';
import { AD_TITLE, meRowLine } from './copy';
import { keepAdMeasurement, useLastAdMeasurement } from './lastRead';

/**
 * Me's "Ad measurement" row (boards AdOnMePhone, AdOnMeWeb; spec rule 12), with the account's value as last read. Me
 * reads it again each time it opens; until the server keeps a choice (null) there is no row. `onOpen` closes Me first.
 */
export function AdMeasurementRow({ onOpen }: { onOpen: () => void }) {
  const { client, doctor } = useSession();
  const id = doctor?.id ?? null;
  const value = useLastAdMeasurement(id);
  useEffect(() => {
    if (!id) return;
    let live = true;
    client.identity
      .me()
      .then((me) => live && keepAdMeasurement(id, me.adMeasurement ?? null))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [client, id]);
  if (!value) return null;
  return (
    <>
      <MenuRow
        label={AD_TITLE}
        detail={meRowLine(value.allowed)}
        onPress={() => {
          onOpen();
          router.push('/ad-measurement');
        }}
      />
      <View style={styles.rule} />
    </>
  );
}

const styles = StyleSheet.create({ rule: { height: 1, backgroundColor: color.border } });
