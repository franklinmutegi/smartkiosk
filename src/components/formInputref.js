import React from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import { TextInput } from 'react-native-paper';

const { width, height } = Dimensions.get('screen');


const FormInputRef=React.forwardRef((props, inputRef ) => {

  const {labelName, ...rest} = props

  return (
    <TextInput
      ref={inputRef}
      label={labelName}
      style={styles.input}
      numberOfLines={1}
      {...rest}
    />
  );
})

const styles = StyleSheet.create({
  input: {
    marginTop: 5,
    marginBottom: 5,
    width: width / 1.5,
    height: height / 15
  }
});

export default FormInputRef;