import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Dimensions,
  ScrollView,
  Platform,
  View,
  Text,
  Button,
  TouchableOpacity,
} from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { Table, Row, Rows } from "react-native-table-component";
import * as Print from "expo-print";
import { shareAsync } from "expo-sharing";
import firebase from "firebase/compat/app";
import "firebase/compat/firestore";
import "firebase/compat/storage";
import keys from "../context/keys.js";

const { width } = Dimensions.get("screen");
firebase.initializeApp(keys.firebaseConfig);

const OnlineClientReport = ({ route }) => {
  const { transactionid, companyname, clientname } = route.params;

  const [selectedPrinter, setSelectedPrinter] = useState();
  const [data1, setDataItems] = useState([]);
  const [salesTotal, setSalesTotal] = useState(0);

  const tableHead = ["Product No.", "Description", "Unit Price"];
  const totalHead = ["", "Sales Total", salesTotal];
  const colWidth = [100, 100, 70];

  // Build table rows in HTML
  const buildHtmlTableRows = () =>
    data1
      .map(
        (val) => `
      <tr>
        <td style="border:1px solid black;">${val.productid}</td>
        <td style="border:1px solid black;">${val.description}</td>
        <td style="border:1px solid black;">${val.sellingprice}</td>
      </tr>
    `
      )
      .join("");

  // Full printable HTML
  const html = {
    html: `
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
    </head>
    <body style="text-align:center;font-family:Helvetica,Arial;">
      <h2>Receipt No: ${transactionid}</h2>
      <p>Welcome our esteemed customer, ${clientname}</p>
      <table style="margin:auto;border:1px solid black;border-collapse:collapse;width:400px;">
        <thead>
          <tr>
            <th style="border:1px solid black;">Pro. Ref. No.</th>
            <th style="border:1px solid black;">Name</th>
            <th style="border:1px solid black;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${buildHtmlTableRows()}
          <tr>
            <td style="border:1px solid black;">Customer</td>
            <td style="border:1px solid black;">Total Sales</td>
            <td style="border:1px solid black;">${salesTotal}</td>
          </tr>
        </tbody>
      </table>
      <p>Thank you for shopping with us. See you soon!</p>
    </body>
    </html>
  `,
  };

  useEffect(() => {
    const unsub = firebase
      .firestore()
      .collection(
        `systemsmartkiosk/${companyname}/sales/onlinesales/${transactionid}`
      )
      .where("sellingprice", "!=", null)
      .onSnapshot((querySnapshot) => {
        const items = [];
        querySnapshot.forEach((doc) => {
          items.push({ ...doc.data(), key: doc.id });
        });
        setDataItems(items);
      });

    const getTotalSale = async () => {
      const doc2 = await firebase
        .firestore()
        .collection(
          `systemsmartkiosk/${companyname}/sales/onlinesales/${transactionid}`
        )
        .doc("totals")
        .get();
      if (doc2.exists) {
        setSalesTotal(doc2.data().salestotal);
      }
    };
    getTotalSale();

    return () => unsub();
  }, [companyname, transactionid]);

  const print = async () => {
    await Print.printAsync(html);
  };

  const printToFile = async () => {
    const { uri } = await Print.printToFileAsync(html);
    await shareAsync(uri, { UTI: ".pdf", mimeType: "application/pdf" });
  };

  const selectPrinter = async () => {
    const printer = await Print.selectPrinterAsync(); // iOS only
    setSelectedPrinter(printer);
  };

  const data2 = data1.map((item) => [
    item.productid,
    item.description,
    item.sellingprice,
  ]);

  return (
    <View style={styles.root}>
      <View style={styles.container1}>
        <View style={styles.cardp}>
          <TouchableOpacity style={styles.button} onPress={print}>
            <MaterialCommunityIcons name="printer" color="white" size={16} />
            <Text style={styles.loginButtonLabel}>Print</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={printToFile}>
            <MaterialCommunityIcons name="share" color="white" size={16} />
            <Text style={styles.loginButtonLabel}>Share</Text>
          </TouchableOpacity>
          {Platform.OS === "ios" && (
            <>
              <Button title="Select printer" onPress={selectPrinter} />
              {selectedPrinter && (
                <Text>{`Selected printer: ${selectedPrinter.name}`}</Text>
              )}
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.name}>
            Customer Receipt No. {transactionid}
          </Text>
        </View>

        <View style={styles.card1}>
          <ScrollView>
            <Table borderStyle={{ borderWidth: 1, borderColor: "skyblue" }}>
              <Row
                data={tableHead}
                widthArr={colWidth}
                style={styles.content}
                textStyle={styles.name}
              />
              <Rows
                data={data2}
                widthArr={colWidth}
                style={styles.content}
                textStyle={styles.time}
              />
              <Row
                data={totalHead}
                widthArr={colWidth}
                style={styles.content}
                textStyle={styles.name}
              />
            </Table>
            <Text style={styles.name}>
              Thank you {clientname}. Please Come Again
            </Text>
          </ScrollView>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0, 165, 0, 0.2)",
  },
  container1: {
    backgroundColor: "rgba(0, 165, 0, 0.34)",
    alignItems: "center",
    flex: 1,
  },
  content: {
    backgroundColor: "rgba(0, 165, 0, 0.25)",
  },
  time: {
    fontSize: 14,
    color: "white",
    justifyContent: "center",
    padding: 5,
  },
  name: {
    fontSize: 16,
    color: "white",
    padding: 5,
  },
  card: {
    backgroundColor: "rgba(0, 165, 0, 0.14)",
    padding: 10,
    marginTop: 2,
    width: "98%",
    alignItems: "center",
  },
  card1: {
    backgroundColor: "rgba(0, 165, 0, 0.16)",
    padding: 10,
    marginTop: 2,
    width: "98%",
    alignItems: "center",
  },
  cardp: {
    backgroundColor: "transparent",
    flexDirection: "row-reverse",
    width: "98%",
  },
  button: {
    backgroundColor: "rgba(0, 165, 0, 0.49)",
    borderRadius: 25,
    padding: 8,
    flexDirection: "row",
    marginLeft: 5,
  },
  loginButtonLabel: {
    fontSize: 12,
    color: "white",
  },
});

export default OnlineClientReport;
